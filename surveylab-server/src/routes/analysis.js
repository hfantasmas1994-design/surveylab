const express = require('express');
const analysisController = require('../controllers/analysisController');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.use(auth);

// Sample size calculator (no survey needed)
router.post('/sample-size', analysisController.calculateSampleSize);

// Survey-specific analysis
router.post('/surveys/:id/reliability', analysisController.runReliabilityAnalysis);
router.get('/surveys/:id/analyses', analysisController.getAnalyses);
router.get('/surveys/:id/analyses/:analysisId', analysisController.getAnalysis);
router.delete('/surveys/:id/analyses/:analysisId', analysisController.deleteAnalysis);
router.post('/surveys/:id/correlation-matrix', analysisController.getCorrelationMatrix);

module.exports = router;
