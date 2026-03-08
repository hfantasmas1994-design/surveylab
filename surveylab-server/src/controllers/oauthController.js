const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const crypto = require('crypto');

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

/**
 * Build the public user payload returned to the client after
 * successful authentication.
 */
const sanitizeUser = (user) => ({
  id: user.id,
  email: user.email,
  fullName: user.fullName,
  institution: user.institution,
  role: user.role,
  avatarUrl: user.avatarUrl
});

/**
 * Generate a random password hash that can never be guessed.
 * OAuth users authenticate through their provider, so the local
 * password field is effectively unused.
 */
const randomPasswordHash = async () => {
  return bcrypt.hash(crypto.randomBytes(32).toString('hex'), 12);
};

// ---------------------------------------------------------------------------
// POST /api/auth/google
// ---------------------------------------------------------------------------

const googleAuth = async (req, res, next) => {
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({ error: 'Google credential is required.' });
    }

    // Decode the Google ID token payload (base64-url encoded JWT part)
    let payload;
    try {
      const base64Payload = credential.split('.')[1];
      // Handle base64-url encoding (replace - with + and _ with /)
      const normalized = base64Payload.replace(/-/g, '+').replace(/_/g, '/');
      payload = JSON.parse(Buffer.from(normalized, 'base64').toString('utf-8'));
    } catch {
      return res.status(400).json({ error: 'Invalid Google credential format.' });
    }

    const { email, name, sub: googleId, picture } = payload;

    if (!email) {
      return res.status(400).json({ error: 'Email not provided by Google.' });
    }

    // Find or create user
    let user = await req.prisma.user.findUnique({
      where: { email: email.toLowerCase() }
    });

    if (!user) {
      const passwordHash = await randomPasswordHash();

      user = await req.prisma.user.create({
        data: {
          email: email.toLowerCase(),
          passwordHash,
          fullName: name || email.split('@')[0],
          institution: '',
          provider: 'google',
          providerId: googleId,
          avatarUrl: picture || null
        }
      });
    } else if (!user.provider) {
      // Existing local user logging in via Google for the first time —
      // link the OAuth provider information.
      user = await req.prisma.user.update({
        where: { id: user.id },
        data: {
          provider: 'google',
          providerId: googleId,
          avatarUrl: user.avatarUrl || picture || null
        }
      });
    }

    const token = generateToken(user.id);

    res.json({
      message: 'Google login successful',
      user: sanitizeUser(user),
      token
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// POST /api/auth/github
// ---------------------------------------------------------------------------

const githubAuth = async (req, res, next) => {
  try {
    const { code, state } = req.body;

    if (!code) {
      return res.status(400).json({ error: 'GitHub authorization code is required.' });
    }

    if (!state) {
      return res.status(400).json({ error: 'State parameter is required for security.' });
    }

    // ---- Exchange code for access token ----
    const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code
      })
    });

    const tokenData = await tokenResponse.json();

    if (tokenData.error || !tokenData.access_token) {
      return res.status(400).json({
        error: 'GitHub authentication failed.',
        details: tokenData.error_description || tokenData.error || 'No access token received.'
      });
    }

    const authHeader = { Authorization: `Bearer ${tokenData.access_token}` };

    // ---- Fetch GitHub user profile ----
    const userResponse = await fetch('https://api.github.com/user', {
      headers: { ...authHeader, 'Accept': 'application/json' }
    });

    if (!userResponse.ok) {
      return res.status(400).json({ error: 'Failed to fetch GitHub user profile.' });
    }

    const githubUser = await userResponse.json();

    // ---- Fetch primary email ----
    let primaryEmail = githubUser.email;

    if (!primaryEmail) {
      const emailsResponse = await fetch('https://api.github.com/user/emails', {
        headers: { ...authHeader, 'Accept': 'application/json' }
      });

      if (emailsResponse.ok) {
        const emails = await emailsResponse.json();
        const primary = emails.find((e) => e.primary && e.verified);
        primaryEmail = primary?.email || emails.find((e) => e.verified)?.email || null;
      }
    }

    if (!primaryEmail) {
      return res.status(400).json({
        error: 'No verified email found in your GitHub account. Please add a verified email to your GitHub profile.'
      });
    }

    // ---- Find or create user ----
    let user = await req.prisma.user.findUnique({
      where: { email: primaryEmail.toLowerCase() }
    });

    if (!user) {
      const passwordHash = await randomPasswordHash();

      user = await req.prisma.user.create({
        data: {
          email: primaryEmail.toLowerCase(),
          passwordHash,
          fullName: githubUser.name || githubUser.login,
          institution: githubUser.company || '',
          provider: 'github',
          providerId: String(githubUser.id),
          avatarUrl: githubUser.avatar_url || null
        }
      });
    } else if (!user.provider) {
      // Link OAuth provider to existing local account.
      user = await req.prisma.user.update({
        where: { id: user.id },
        data: {
          provider: 'github',
          providerId: String(githubUser.id),
          avatarUrl: user.avatarUrl || githubUser.avatar_url || null
        }
      });
    }

    const token = generateToken(user.id);

    res.json({
      message: 'GitHub login successful',
      user: sanitizeUser(user),
      token
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { googleAuth, githubAuth };
