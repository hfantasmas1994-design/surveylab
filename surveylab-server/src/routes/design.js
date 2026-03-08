const express = require('express');
const designController = require('../controllers/designController');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.use(auth);

// Full design
router.get('/:id/design', designController.getDesign);
router.put('/:id/design', designController.updateDesign);

// Sections
router.post('/:id/sections', designController.addSection);
router.put('/:id/sections/:sectionId', designController.updateSection);
router.delete('/:id/sections/:sectionId', designController.deleteSection);

// Questions
router.post('/:id/sections/:sectionId/questions', designController.addQuestion);
router.put('/:id/questions/:questionId', designController.updateQuestion);
router.delete('/:id/questions/:questionId', designController.deleteQuestion);

module.exports = router;
