/**
 * Admin Controller
 * Endpoints for user management and platform analytics
 */

const getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search = '', institution = '' } = req.query;
    const skip = (page - 1) * limit;

    const conditions = [];

    if (search) {
      conditions.push({
        OR: [
          { fullName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
          { institution: { contains: search, mode: 'insensitive' } }
        ]
      });
    }

    if (institution) {
      conditions.push({ institution: { equals: institution, mode: 'insensitive' } });
    }

    const where = conditions.length > 0 ? { AND: conditions } : {};

    const [users, total] = await Promise.all([
      req.prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          fullName: true,
          institution: true,
          gender: true,
          avatarUrl: true,
          role: true,
          provider: true,
          createdAt: true,
          _count: { select: { surveys: true, responses: true } }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit)
      }),
      req.prisma.user.count({ where })
    ]);

    // For each user, get total responses received on their surveys
    const usersWithStats = await Promise.all(
      users.map(async (user) => {
        const responsesReceived = await req.prisma.response.count({
          where: { survey: { userId: user.id } }
        });
        return {
          ...user,
          surveysCount: user._count.surveys,
          responsesReceived,
          responsesGiven: user._count.responses
        };
      })
    );

    res.json({
      users: usersWithStats,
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

const getUserDetail = async (req, res, next) => {
  try {
    const user = await req.prisma.user.findUnique({
      where: { id: req.params.id },
      select: {
        id: true,
        email: true,
        fullName: true,
        institution: true,
        gender: true,
        avatarUrl: true,
        role: true,
        provider: true,
        createdAt: true,
        surveys: {
          select: {
            id: true,
            title: true,
            status: true,
            createdAt: true,
            _count: { select: { responses: true, sections: true } }
          },
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    next(error);
  }
};

const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalSurveys,
      totalResponses,
      surveysByStatus,
      recentUsers
    ] = await Promise.all([
      req.prisma.user.count(),
      req.prisma.survey.count(),
      req.prisma.response.count(),
      req.prisma.survey.groupBy({
        by: ['status'],
        _count: { id: true }
      }),
      req.prisma.user.count({
        where: {
          createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
        }
      })
    ]);

    // Published surveys with at least one response (active usage)
    const activeSurveys = await req.prisma.survey.count({
      where: {
        status: 'published',
        responses: { some: {} }
      }
    });

    // Average responses per survey (only published ones)
    const publishedSurveys = await req.prisma.survey.count({
      where: { status: { in: ['published', 'closed'] } }
    });

    const avgResponsesPerSurvey = publishedSurveys > 0
      ? (totalResponses / publishedSurveys).toFixed(1)
      : 0;

    // Completion rate: responses with completedAt vs total
    const completedResponses = await req.prisma.response.count({
      where: { completedAt: { not: null } }
    });
    const completionRate = totalResponses > 0
      ? ((completedResponses / totalResponses) * 100).toFixed(1)
      : 0;

    const statusMap = {};
    surveysByStatus.forEach(s => { statusMap[s.status] = s._count.id; });

    res.json({
      totalUsers,
      totalSurveys,
      totalResponses,
      recentUsers,
      activeSurveys,
      avgResponsesPerSurvey: parseFloat(avgResponsesPerSurvey),
      completionRate: parseFloat(completionRate),
      completedResponses,
      surveysByStatus: {
        draft: statusMap.draft || 0,
        published: statusMap.published || 0,
        closed: statusMap.closed || 0,
        archived: statusMap.archived || 0
      }
    });
  } catch (error) {
    next(error);
  }
};

const getUsageMetrics = async (req, res, next) => {
  try {
    // Users registered per month (last 12 months)
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
    twelveMonthsAgo.setDate(1);
    twelveMonthsAgo.setHours(0, 0, 0, 0);

    const users = await req.prisma.user.findMany({
      where: { createdAt: { gte: twelveMonthsAgo } },
      select: { createdAt: true }
    });

    const usersByMonth = {};
    users.forEach(u => {
      const key = `${u.createdAt.getFullYear()}-${String(u.createdAt.getMonth() + 1).padStart(2, '0')}`;
      usersByMonth[key] = (usersByMonth[key] || 0) + 1;
    });

    // Build 12-month array
    const registrationsByMonth = [];
    for (let i = 0; i < 12; i++) {
      const d = new Date(twelveMonthsAgo);
      d.setMonth(d.getMonth() + i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
      registrationsByMonth.push({
        month: `${monthNames[d.getMonth()]} ${d.getFullYear()}`,
        count: usersByMonth[key] || 0
      });
    }

    // Surveys created per month
    const surveys = await req.prisma.survey.findMany({
      where: { createdAt: { gte: twelveMonthsAgo } },
      select: { createdAt: true }
    });

    const surveysByMonth = {};
    surveys.forEach(s => {
      const key = `${s.createdAt.getFullYear()}-${String(s.createdAt.getMonth() + 1).padStart(2, '0')}`;
      surveysByMonth[key] = (surveysByMonth[key] || 0) + 1;
    });

    const surveysCreatedByMonth = [];
    for (let i = 0; i < 12; i++) {
      const d = new Date(twelveMonthsAgo);
      d.setMonth(d.getMonth() + i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
      surveysCreatedByMonth.push({
        month: `${monthNames[d.getMonth()]} ${d.getFullYear()}`,
        count: surveysByMonth[key] || 0
      });
    }

    // Top users by surveys created
    const topUsers = await req.prisma.user.findMany({
      select: {
        id: true,
        fullName: true,
        email: true,
        institution: true,
        avatarUrl: true,
        _count: { select: { surveys: true } }
      },
      orderBy: { surveys: { _count: 'desc' } },
      take: 10
    });

    // Satisfaction proxy: surveys that received responses / total published
    const publishedWithResponses = await req.prisma.survey.count({
      where: { status: { in: ['published', 'closed'] }, responses: { some: {} } }
    });
    const totalPublished = await req.prisma.survey.count({
      where: { status: { in: ['published', 'closed'] } }
    });
    const effectivenessRate = totalPublished > 0
      ? ((publishedWithResponses / totalPublished) * 100).toFixed(1)
      : 0;

    // Average questions per survey
    const allSections = await req.prisma.section.findMany({
      select: { _count: { select: { questions: true } }, surveyId: true }
    });
    const questionsPerSurvey = {};
    allSections.forEach(s => {
      questionsPerSurvey[s.surveyId] = (questionsPerSurvey[s.surveyId] || 0) + s._count.questions;
    });
    const qCounts = Object.values(questionsPerSurvey);
    const avgQuestionsPerSurvey = qCounts.length > 0
      ? (qCounts.reduce((a, b) => a + b, 0) / qCounts.length).toFixed(1)
      : 0;

    res.json({
      registrationsByMonth,
      surveysCreatedByMonth,
      topUsers: topUsers.map(u => ({
        ...u,
        surveysCount: u._count.surveys
      })),
      effectivenessRate: parseFloat(effectivenessRate),
      avgQuestionsPerSurvey: parseFloat(avgQuestionsPerSurvey)
    });
  } catch (error) {
    next(error);
  }
};

const getInstitutions = async (req, res, next) => {
  try {
    const users = await req.prisma.user.findMany({
      where: { institution: { not: null } },
      select: {
        institution: true,
        _count: { select: { surveys: true } }
      }
    });

    // Group by institution
    const institutionMap = {};
    users.forEach(u => {
      const inst = u.institution?.trim();
      if (!inst) return;
      if (!institutionMap[inst]) {
        institutionMap[inst] = { name: inst, researchers: 0, totalSurveys: 0 };
      }
      institutionMap[inst].researchers += 1;
      institutionMap[inst].totalSurveys += u._count.surveys;
    });

    const institutions = Object.values(institutionMap)
      .sort((a, b) => b.researchers - a.researchers);

    res.json({ institutions });
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    // No permitir que un admin se elimine a si mismo
    if (id === req.user.id) {
      return res.status(400).json({ error: 'No puedes eliminar tu propia cuenta de administrador.' });
    }

    const user = await req.prisma.user.findUnique({
      where: { id },
      select: { id: true, role: true, fullName: true }
    });

    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado.' });
    }

    // Eliminar usuario (las encuestas se eliminan en cascada por el schema)
    await req.prisma.user.delete({ where: { id } });

    res.json({ message: `Usuario "${user.fullName}" eliminado correctamente.` });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUsers,
  getUserDetail,
  getDashboardStats,
  getUsageMetrics,
  getInstitutions,
  deleteUser
};
