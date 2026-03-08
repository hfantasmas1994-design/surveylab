const express = require('express');
const { body } = require('express-validator');
const surveyController = require('../controllers/surveyController');
const responseController = require('../controllers/responseController');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Validation
const surveyValidation = [
  body('title')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Title must be 1-200 characters')
];

// All routes require authentication
router.use(auth);

// CRUD
router.get('/', surveyController.list);
router.get('/:id', surveyController.get);
router.post('/', surveyValidation, surveyController.create);
router.put('/:id', surveyValidation, surveyController.update);
router.delete('/:id', surveyController.remove);

// Responses
router.get('/:id/responses', responseController.getResponses);
router.get('/:id/responses/stats', responseController.getResponseStats);

// Actions
router.post('/:id/publish', surveyController.publish);
router.post('/:id/close', surveyController.close);
router.post('/:id/reopen', surveyController.reopen);
router.post('/:id/duplicate', surveyController.duplicate);
router.post('/:id/regenerate-token', surveyController.regenerateToken);

module.exports = router;
