const express = require('express');
const adminController = require('../controllers/adminController');
const { auth, adminOnly } = require('../middleware/auth');

const router = express.Router();

// All admin routes require authentication + admin role
router.use(auth, adminOnly);

router.get('/users', adminController.getUsers);
router.get('/users/:id', adminController.getUserDetail);
router.delete('/users/:id', adminController.deleteUser);
router.get('/stats', adminController.getDashboardStats);
router.get('/usage', adminController.getUsageMetrics);
router.get('/institutions', adminController.getInstitutions);

module.exports = router;
