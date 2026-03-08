const express = require('express');
const { auth } = require('../middleware/auth');
const exportService = require('../services/exportService');
const qrService = require('../services/qrService');

const router = express.Router();

router.use(auth);

// Export responses
router.get('/surveys/:id/responses/csv', async (req, res, next) => {
  try {
    const { id } = req.params;

    const survey = await req.prisma.survey.findFirst({
      where: { id, userId: req.user.id },
      include: {
        sections: {
          orderBy: { order: 'asc' },
          include: {
            questions: { orderBy: { order: 'asc' } }
          }
        }
      }
    });

    if (!survey) {
      return res.status(404).json({ error: 'Survey not found' });
    }

    const responses = await req.prisma.response.findMany({
      where: { surveyId: id },
      include: { answers: true },
      orderBy: { completedAt: 'desc' }
    });

    const csv = exportService.exportToCSV(survey, responses);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${survey.title}-responses.csv"`);
    res.send(csv);
  } catch (error) {
    next(error);
  }
});

router.get('/surveys/:id/responses/xlsx', async (req, res, next) => {
  try {
    const { id } = req.params;

    const survey = await req.prisma.survey.findFirst({
      where: { id, userId: req.user.id },
      include: {
        sections: {
          orderBy: { order: 'asc' },
          include: {
            questions: { orderBy: { order: 'asc' } }
          }
        }
      }
    });

    if (!survey) {
      return res.status(404).json({ error: 'Survey not found' });
    }

    const responses = await req.prisma.response.findMany({
      where: { surveyId: id },
      include: { answers: true },
      orderBy: { completedAt: 'desc' }
    });

    const buffer = await exportService.exportToXLSX(survey, responses);

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${survey.title}-responses.xlsx"`);
    res.send(buffer);
  } catch (error) {
    next(error);
  }
});

router.get('/surveys/:id/responses/spss', async (req, res, next) => {
  try {
    const { id } = req.params;

    const survey = await req.prisma.survey.findFirst({
      where: { id, userId: req.user.id },
      include: {
        sections: {
          orderBy: { order: 'asc' },
          include: {
            questions: { orderBy: { order: 'asc' } }
          }
        }
      }
    });

    if (!survey) {
      return res.status(404).json({ error: 'Survey not found' });
    }

    const responses = await req.prisma.response.findMany({
      where: { surveyId: id },
      include: { answers: true },
      orderBy: { completedAt: 'desc' }
    });

    const { data, syntax } = exportService.exportToSPSS(survey, responses);

    // Return both files info
    res.json({
      dataFile: {
        content: data,
        filename: `${survey.title}-data.csv`,
        contentType: 'text/csv'
      },
      syntaxFile: {
        content: syntax,
        filename: `${survey.title}-syntax.sps`,
        contentType: 'text/plain'
      }
    });
  } catch (error) {
    next(error);
  }
});

// QR Code
router.get('/surveys/:id/qr', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { format = 'dataurl' } = req.query;

    const survey = await req.prisma.survey.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!survey) {
      return res.status(404).json({ error: 'Survey not found' });
    }

    const baseUrl = process.env.CLIENT_URL || 'http://localhost:5173';

    if (format === 'png') {
      const buffer = await qrService.generateQRBuffer(
        `${baseUrl}/s/${survey.shareToken}`
      );
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Content-Disposition', `attachment; filename="${survey.title}-qr.png"`);
      res.send(buffer);
    } else {
      const dataUrl = await qrService.generateSurveyQR(survey.shareToken, baseUrl);
      res.json({
        qrCode: dataUrl,
        surveyUrl: `${baseUrl}/s/${survey.shareToken}`
      });
    }
  } catch (error) {
    next(error);
  }
});

module.exports = router;
