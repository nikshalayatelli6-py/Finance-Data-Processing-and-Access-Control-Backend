const express = require('express');
const {
  getSummary,
  getCategoryTotals,
  getRecentActivity,
  getMonthlyTrends,
  getInsights,
} = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');
const { restrictTo } = require('../middleware/roleMiddleware');

const router = express.Router();

// All dashboard routes require authentication
router.use(protect);

// Basic dashboard data - accessible to all authenticated users (Viewer, Analyst, Admin)
router.get('/summary', getSummary);
router.get('/categories', getCategoryTotals);
router.get('/recent', getRecentActivity);
router.get('/trends', getMonthlyTrends);

// Advanced insights - only for Analyst and Admin
router.get('/insights', restrictTo('analyst', 'admin'), getInsights);

module.exports = router;