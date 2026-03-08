const statsEngine = require('../services/statsEngine');
const sampleSizeCalc = require('../services/sampleSizeCalc');

const runReliabilityAnalysis = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { questionIds, reversedItems = [], maxScale = 5, name } = req.body;

    // Verify survey ownership
    const survey = await req.prisma.survey.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!survey) {
      return res.status(404).json({ error: 'Survey not found' });
    }

    // Get responses for selected questions
    const responses = await req.prisma.response.findMany({
      where: { surveyId: id, completedAt: { not: null } },
      include: {
        answers: {
          where: { questionId: { in: questionIds } },
          include: {
            question: {
              select: { id: true, text: true, type: true, settings: true }
            }
          }
        }
      }
    });

    if (responses.length < 3) {
      return res.status(400).json({
        error: 'Need at least 3 complete responses for reliability analysis'
      });
    }

    // Build data matrix
    const dataMatrix = [];
    const validResponses = responses.filter(r =>
      r.answers.length === questionIds.length &&
      r.answers.every(a => a.numericValue !== null)
    );

    if (validResponses.length < 3) {
      return res.status(400).json({
        error: 'Need at least 3 responses with all questions answered'
      });
    }

    for (const response of validResponses) {
      const row = questionIds.map(qId => {
        const answer = response.answers.find(a => a.questionId === qId);
        return answer?.numericValue || 0;
      });
      dataMatrix.push(row);
    }

    // Get reversed item indices
    const reversedIndices = reversedItems
      .map(qId => questionIds.indexOf(qId))
      .filter(idx => idx !== -1);

    // Run analysis
    const results = statsEngine.fullReliabilityAnalysis(
      dataMatrix,
      reversedIndices,
      maxScale
    );

    // Get question texts for item stats
    const questions = await req.prisma.question.findMany({
      where: { id: { in: questionIds } },
      select: { id: true, text: true }
    });

    const questionMap = new Map(questions.map(q => [q.id, q.text]));

    results.itemStatistics = results.itemStatistics.map((item, idx) => ({
      ...item,
      questionId: questionIds[idx],
      questionText: questionMap.get(questionIds[idx])
    }));

    // Save analysis
    const analysis = await req.prisma.reliabilityAnalysis.create({
      data: {
        surveyId: id,
        name: name || `Analysis ${new Date().toISOString()}`,
        questionIds: questionIds,
        cronbachAlpha: results.reliability.alpha,
        itemStats: results.itemStatistics,
        kmoValue: results.factorSuitability.kmo.kmo,
        bartlettChi2: results.factorSuitability.bartlett.chi2,
        bartlettDf: results.factorSuitability.bartlett.df,
        bartlettPValue: results.factorSuitability.bartlett.pValue,
        factorLoadings: results.factorAnalysis?.rotatedLoadings || null,
        eigenvalues: results.factorAnalysis?.eigenvalues || null
      }
    });

    res.json({
      analysisId: analysis.id,
      results,
      metadata: {
        numResponses: validResponses.length,
        numItems: questionIds.length,
        reversedItems: reversedIndices.length
      }
    });
  } catch (error) {
    next(error);
  }
};

const getAnalyses = async (req, res, next) => {
  try {
    const { id } = req.params;

    const survey = await req.prisma.survey.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!survey) {
      return res.status(404).json({ error: 'Survey not found' });
    }

    const analyses = await req.prisma.reliabilityAnalysis.findMany({
      where: { surveyId: id },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ analyses });
  } catch (error) {
    next(error);
  }
};

const getAnalysis = async (req, res, next) => {
  try {
    const { id, analysisId } = req.params;

    const analysis = await req.prisma.reliabilityAnalysis.findFirst({
      where: { id: analysisId, surveyId: id },
      include: {
        survey: {
          select: { userId: true }
        }
      }
    });

    if (!analysis || analysis.survey.userId !== req.user.id) {
      return res.status(404).json({ error: 'Analysis not found' });
    }

    res.json({ analysis });
  } catch (error) {
    next(error);
  }
};

const deleteAnalysis = async (req, res, next) => {
  try {
    const { id, analysisId } = req.params;

    const analysis = await req.prisma.reliabilityAnalysis.findFirst({
      where: { id: analysisId, surveyId: id },
      include: {
        survey: {
          select: { userId: true }
        }
      }
    });

    if (!analysis || analysis.survey.userId !== req.user.id) {
      return res.status(404).json({ error: 'Analysis not found' });
    }

    await req.prisma.reliabilityAnalysis.delete({
      where: { id: analysisId }
    });

    res.json({ message: 'Analysis deleted' });
  } catch (error) {
    next(error);
  }
};

const calculateSampleSize = async (req, res, next) => {
  try {
    const { type, ...params } = req.body;

    let result;

    switch (type) {
      case 'proportion':
        result = sampleSizeCalc.sampleSizeForProportion(params);
        break;
      case 'mean':
        result = sampleSizeCalc.sampleSizeForMean(params);
        break;
      case 'twoProportions':
        result = sampleSizeCalc.sampleSizeForTwoProportions(params);
        break;
      case 'twoMeans':
        result = sampleSizeCalc.sampleSizeForTwoMeans(params);
        break;
      case 'correlation':
        result = sampleSizeCalc.sampleSizeForCorrelation(params);
        break;
      case 'factorAnalysis':
        result = sampleSizeCalc.sampleSizeForFactorAnalysis(params);
        break;
      case 'marginOfError':
        result = sampleSizeCalc.calculateMarginOfError(params);
        break;
      default:
        return res.status(400).json({ error: 'Invalid calculation type' });
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
};

const getCorrelationMatrix = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { questionIds } = req.body;

    const survey = await req.prisma.survey.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!survey) {
      return res.status(404).json({ error: 'Survey not found' });
    }

    const responses = await req.prisma.response.findMany({
      where: { surveyId: id, completedAt: { not: null } },
      include: {
        answers: {
          where: { questionId: { in: questionIds } }
        }
      }
    });

    // Build data matrix
    const validResponses = responses.filter(r =>
      r.answers.length === questionIds.length &&
      r.answers.every(a => a.numericValue !== null)
    );

    if (validResponses.length < 3) {
      return res.status(400).json({
        error: 'Need at least 3 valid responses'
      });
    }

    const dataMatrix = validResponses.map(r =>
      questionIds.map(qId => {
        const answer = r.answers.find(a => a.questionId === qId);
        return answer?.numericValue || 0;
      })
    );

    const corrMatrix = statsEngine.correlationMatrix(dataMatrix);

    // Get question labels
    const questions = await req.prisma.question.findMany({
      where: { id: { in: questionIds } },
      select: { id: true, text: true }
    });

    const labels = questionIds.map(qId =>
      questions.find(q => q.id === qId)?.text || qId
    );

    res.json({
      correlationMatrix: corrMatrix,
      labels,
      numResponses: validResponses.length
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  runReliabilityAnalysis,
  getAnalyses,
  getAnalysis,
  deleteAnalysis,
  calculateSampleSize,
  getCorrelationMatrix
};
