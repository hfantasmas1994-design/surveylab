const crypto = require('crypto');
const { validationResult } = require('express-validator');

const generateShareToken = () => {
  return crypto.randomBytes(16).toString('hex');
};

const list = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const where = {
      userId: req.user.id,
      ...(status && { status })
    };

    const [surveys, total] = await Promise.all([
      req.prisma.survey.findMany({
        where,
        include: {
          _count: { select: { responses: true, sections: true } }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit)
      }),
      req.prisma.survey.count({ where })
    ]);

    res.json({
      surveys,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

const get = async (req, res, next) => {
  try {
    const survey = await req.prisma.survey.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id
      },
      include: {
        sections: {
          orderBy: { order: 'asc' },
          include: {
            questions: { orderBy: { order: 'asc' } }
          }
        },
        _count: { select: { responses: true } }
      }
    });

    if (!survey) {
      return res.status(404).json({ error: 'Survey not found' });
    }

    res.json({ survey });
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description, isAnonymous, requiresAuth, maxResponses, startDate, endDate, settings } = req.body;

    const survey = await req.prisma.survey.create({
      data: {
        userId: req.user.id,
        title,
        description,
        isAnonymous: isAnonymous ?? true,
        requiresAuth: requiresAuth ?? false,
        maxResponses,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        shareToken: generateShareToken(),
        settings
      }
    });

    res.status(201).json({ survey });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const survey = await req.prisma.survey.findFirst({
      where: { id: req.params.id, userId: req.user.id }
    });

    if (!survey) {
      return res.status(404).json({ error: 'Survey not found' });
    }

    const { title, description, isAnonymous, requiresAuth, maxResponses, startDate, endDate, settings } = req.body;

    const updated = await req.prisma.survey.update({
      where: { id: req.params.id },
      data: {
        ...(title && { title }),
        ...(description !== undefined && { description }),
        ...(isAnonymous !== undefined && { isAnonymous }),
        ...(requiresAuth !== undefined && { requiresAuth }),
        ...(maxResponses !== undefined && { maxResponses }),
        ...(startDate !== undefined && { startDate: startDate ? new Date(startDate) : null }),
        ...(endDate !== undefined && { endDate: endDate ? new Date(endDate) : null }),
        ...(settings && { settings })
      }
    });

    res.json({ survey: updated });
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const survey = await req.prisma.survey.findFirst({
      where: { id: req.params.id, userId: req.user.id }
    });

    if (!survey) {
      return res.status(404).json({ error: 'Survey not found' });
    }

    await req.prisma.survey.delete({
      where: { id: req.params.id }
    });

    res.json({ message: 'Survey deleted successfully' });
  } catch (error) {
    next(error);
  }
};

const publish = async (req, res, next) => {
  try {
    const survey = await req.prisma.survey.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: {
        sections: {
          include: { questions: true }
        }
      }
    });

    if (!survey) {
      return res.status(404).json({ error: 'Survey not found' });
    }

    // Validate survey has questions
    const totalQuestions = survey.sections.reduce((sum, s) => sum + s.questions.length, 0);
    if (totalQuestions === 0) {
      return res.status(400).json({ error: 'Survey must have at least one question to publish' });
    }

    const updateData = { status: 'published' };

    // Handle optional time limits
    const { startDate, endDate } = req.body || {};
    updateData.startDate = startDate ? new Date(startDate) : new Date();
    updateData.endDate = endDate ? new Date(endDate) : null;

    const updated = await req.prisma.survey.update({
      where: { id: req.params.id },
      data: updateData
    });

    res.json({
      survey: updated,
      shareUrl: `${process.env.CLIENT_URL}/s/${updated.shareToken}`
    });
  } catch (error) {
    next(error);
  }
};

const close = async (req, res, next) => {
  try {
    const survey = await req.prisma.survey.findFirst({
      where: { id: req.params.id, userId: req.user.id }
    });

    if (!survey) {
      return res.status(404).json({ error: 'Survey not found' });
    }

    const updated = await req.prisma.survey.update({
      where: { id: req.params.id },
      data: { status: 'closed' }
    });

    res.json({ survey: updated });
  } catch (error) {
    next(error);
  }
};

const reopen = async (req, res, next) => {
  try {
    const survey = await req.prisma.survey.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: {
        sections: {
          include: { questions: true }
        }
      }
    });

    if (!survey) {
      return res.status(404).json({ error: 'Survey not found' });
    }

    if (survey.status !== 'closed') {
      return res.status(400).json({ error: 'Only closed surveys can be reopened' });
    }

    const { startDate, endDate } = req.body || {};
    const updateData = {
      status: 'published',
      startDate: startDate ? new Date(startDate) : new Date(),
      endDate: endDate ? new Date(endDate) : null
    };

    const updated = await req.prisma.survey.update({
      where: { id: req.params.id },
      data: updateData
    });

    res.json({
      survey: updated,
      shareUrl: `${process.env.CLIENT_URL}/s/${updated.shareToken}`
    });
  } catch (error) {
    next(error);
  }
};

const duplicate = async (req, res, next) => {
  try {
    const survey = await req.prisma.survey.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: {
        sections: {
          include: { questions: true }
        }
      }
    });

    if (!survey) {
      return res.status(404).json({ error: 'Survey not found' });
    }

    // Create duplicate
    const newSurvey = await req.prisma.survey.create({
      data: {
        userId: req.user.id,
        title: `${survey.title} (Copy)`,
        description: survey.description,
        isAnonymous: survey.isAnonymous,
        requiresAuth: survey.requiresAuth,
        maxResponses: survey.maxResponses,
        settings: survey.settings,
        shareToken: generateShareToken(),
        sections: {
          create: survey.sections.map(section => ({
            title: section.title,
            description: section.description,
            order: section.order,
            questions: {
              create: section.questions.map(q => ({
                type: q.type,
                text: q.text,
                description: q.description,
                required: q.required,
                order: q.order,
                options: q.options,
                settings: q.settings
              }))
            }
          }))
        }
      },
      include: {
        sections: {
          include: { questions: true }
        }
      }
    });

    res.status(201).json({ survey: newSurvey });
  } catch (error) {
    next(error);
  }
};

const regenerateToken = async (req, res, next) => {
  try {
    const survey = await req.prisma.survey.findFirst({
      where: { id: req.params.id, userId: req.user.id }
    });

    if (!survey) {
      return res.status(404).json({ error: 'Survey not found' });
    }

    const updated = await req.prisma.survey.update({
      where: { id: req.params.id },
      data: { shareToken: generateShareToken() }
    });

    res.json({
      shareToken: updated.shareToken,
      shareUrl: `${process.env.CLIENT_URL}/s/${updated.shareToken}`
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  list,
  get,
  create,
  update,
  remove,
  publish,
  close,
  reopen,
  duplicate,
  regenerateToken
};
