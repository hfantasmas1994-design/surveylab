const GITHUB_CLIENT_ID = import.meta.env.VITE_GITHUB_CLIENT_ID;

/**
 * Genera un state CSRF, lo almacena en sessionStorage y retorna
 * la URL de autorización de GitHub. Retorna null si el client ID
 * no está configurado.
 */
export function redirectToGitHub() {
  if (!GITHUB_CLIENT_ID) return null;

  const state = crypto.randomUUID();
  sessionStorage.setItem('github_oauth_state', state);

  const redirectUri = encodeURIComponent(
    `${window.location.origin}/auth/github/callback`
  );

  return `https://github.com/login/oauth/authorize?client_id=${GITHUB_CLIENT_ID}&redirect_uri=${redirectUri}&scope=user:email&state=${state}`;
}
