const getSurveyByToken = async (req, res, next) => {
  try {
    const { token } = req.params;

    const survey = await req.prisma.survey.findUnique({
      where: { shareToken: token },
      include: {
        sections: {
          orderBy: { order: 'asc' },
          include: {
            questions: {
              orderBy: { order: 'asc' },
              select: {
                id: true,
                type: true,
                text: true,
                description: true,
                required: true,
                order: true,
                options: true,
                settings: true
              }
            }
          }
        },
        _count: { select: { responses: true } }
      }
    });

    if (!survey) {
      return res.status(404).json({ error: 'Survey not found' });
    }

    // Check if survey is published
    if (survey.status !== 'published') {
      return res.status(403).json({ error: 'This survey is not currently accepting responses' });
    }

    // Check date constraints
    const now = new Date();
    if (survey.startDate && now < survey.startDate) {
      return res.status(403).json({
        error: 'This survey has not started yet',
        code: 'NOT_STARTED',
        startDate: survey.startDate
      });
    }
    if (survey.endDate && now > survey.endDate) {
      return res.status(403).json({
        error: 'This survey has ended',
        code: 'ENDED',
        endDate: survey.endDate
      });
    }

    // Check max responses
    if (survey.maxResponses && survey._count.responses >= survey.maxResponses) {
      return res.status(403).json({ error: 'This survey has reached maximum responses' });
    }

    // Check auth requirement
    if (survey.requiresAuth && !req.user) {
      return res.status(401).json({ error: 'Authentication required to respond' });
    }

    // Remove sensitive data
    const { userId, shareToken, ...publicSurvey } = survey;

    res.json({ survey: publicSurvey });
  } catch (error) {
    next(error);
  }
};

const submitResponse = async (req, res, next) => {
  try {
    const { token } = req.params;
    const { answers } = req.body;

    const survey = await req.prisma.survey.findUnique({
      where: { shareToken: token },
      include: {
        sections: {
          include: {
            questions: true
          }
        },
        _count: { select: { responses: true } }
      }
    });

    if (!survey) {
      return res.status(404).json({ error: 'Survey not found' });
    }

    // Validations
    if (survey.status !== 'published') {
      return res.status(403).json({ error: 'This survey is not accepting responses' });
    }

    const now = new Date();
    if (survey.startDate && now < survey.startDate) {
      return res.status(403).json({
        error: 'This survey has not started yet',
        code: 'NOT_STARTED',
        startDate: survey.startDate
      });
    }
    if (survey.endDate && now > survey.endDate) {
      return res.status(403).json({
        error: 'This survey has ended',
        code: 'ENDED',
        endDate: survey.endDate
      });
    }
    if (survey.maxResponses && survey._count.responses >= survey.maxResponses) {
      return res.status(403).json({ error: 'Maximum responses reached' });
    }

    // Get all questions
    const allQuestions = survey.sections.flatMap(s => s.questions);
    const questionMap = new Map(allQuestions.map(q => [q.id, q]));

    // Validate required questions
    const requiredQuestions = allQuestions.filter(q => q.required);
    for (const q of requiredQuestions) {
      const answer = answers.find(a => a.questionId === q.id);
      if (!answer || (answer.value === null && answer.numericValue === null && !answer.selectedOptions)) {
        return res.status(400).json({
          error: `Required question not answered`,
          questionId: q.id
        });
      }
    }

    // Create response with answers
    const response = await req.prisma.response.create({
      data: {
        surveyId: survey.id,
        userId: req.user?.id || null,
        completedAt: new Date(),
        ipAddress: survey.isAnonymous ? null : req.ip,
        userAgent: survey.isAnonymous ? null : req.get('user-agent'),
        answers: {
          create: answers.map(a => {
            const question = questionMap.get(a.questionId);
            let numericValue = a.numericValue;

            // Convert Likert text values to numeric if needed
            if (question?.type === 'likert' && a.value && !numericValue) {
              numericValue = parseFloat(a.value);
            }

            return {
              questionId: a.questionId,
              value: a.value?.toString() || null,
              numericValue: numericValue || null,
              selectedOptions: a.selectedOptions || null
            };
          })
        }
      },
      include: {
        answers: true
      }
    });

    res.status(201).json({
      message: 'Response submitted successfully',
      responseId: response.id
    });
  } catch (error) {
    next(error);
  }
};

const getResponses = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 50 } = req.query;
    const skip = (page - 1) * limit;

    const survey = await req.prisma.survey.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!survey) {
      return res.status(404).json({ error: 'Survey not found' });
    }

    const [responses, total] = await Promise.all([
      req.prisma.response.findMany({
        where: { surveyId: id },
        include: {
          answers: {
            include: {
              question: {
                select: { id: true, text: true, type: true }
              }
            }
          },
          user: survey.isAnonymous ? false : {
            select: { id: true, email: true, fullName: true }
          }
        },
        orderBy: { completedAt: 'desc' },
        skip,
        take: parseInt(limit)
      }),
      req.prisma.response.count({ where: { surveyId: id } })
    ]);

    res.json({
      responses,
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

const getResponseStats = async (req, res, next) => {
  try {
    const { id } = req.params;

    const survey = await req.prisma.survey.findFirst({
      where: { id, userId: req.user.id },
      include: {
        sections: {
          include: {
            questions: {
              include: {
                answers: true
              }
            }
          }
        },
        _count: { select: { responses: true } }
      }
    });

    if (!survey) {
      return res.status(404).json({ error: 'Survey not found' });
    }

    // Calculate stats for each question
    const questionStats = [];
    for (const section of survey.sections) {
      for (const question of section.questions) {
        const stats = {
          questionId: question.id,
          text: question.text,
          type: question.type,
          totalResponses: question.answers.length
        };

        if (['likert', 'number'].includes(question.type)) {
          const values = question.answers
            .map(a => a.numericValue)
            .filter(v => v !== null);

          if (values.length > 0) {
            stats.mean = values.reduce((a, b) => a + b, 0) / values.length;
            stats.min = Math.min(...values);
            stats.max = Math.max(...values);
            stats.stdDev = Math.sqrt(
              values.reduce((sq, n) => sq + Math.pow(n - stats.mean, 2), 0) / values.length
            );
          }
        }

        if (['single_choice', 'multiple_choice', 'likert'].includes(question.type)) {
          const distribution = {};
          for (const answer of question.answers) {
            if (answer.selectedOptions) {
              const selected = Array.isArray(answer.selectedOptions)
                ? answer.selectedOptions
                : [answer.selectedOptions];
              for (const opt of selected) {
                distribution[opt] = (distribution[opt] || 0) + 1;
              }
            } else if (answer.value) {
              distribution[answer.value] = (distribution[answer.value] || 0) + 1;
            }
          }
          stats.distribution = distribution;
        }

        questionStats.push(stats);
      }
    }

    res.json({
      surveyId: id,
      totalResponses: survey._count.responses,
      questionStats
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSurveyByToken,
  submitResponse,
  getResponses,
  getResponseStats
};
