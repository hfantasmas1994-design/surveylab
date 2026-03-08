const express = require('express');
const responseController = require('../controllers/responseController');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Public routes (optional auth for surveys that require it)
router.get('/surveys/:token', optionalAuth, responseController.getSurveyByToken);
router.post('/surveys/:token/respond', optionalAuth, responseController.submitResponse);

module.exports = router;
