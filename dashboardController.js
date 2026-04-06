const Record = require('../models/Record');
const AppError = require('../utils/AppError');

// @desc    Get dashboard summary (totals, net balance)
// @route   GET /api/dashboard/summary
// @access  Private (Viewer, Analyst, Admin)
const getSummary = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const matchStage = {};

    if (startDate || endDate) {
      matchStage.date = {};
      if (startDate) matchStage.date.$gte = new Date(startDate);
      if (endDate) matchStage.date.$lte = new Date(endDate);
    }

    const aggregation = await Record.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$type',
          totalAmount: { $sum: '$amount' },
        },
      },
    ]);

    let totalIncome = 0;
    let totalExpenses = 0;

    aggregation.forEach((item) => {
      if (item._id === 'income') totalIncome = item.totalAmount;
      if (item._id === 'expense') totalExpenses = item.totalAmount;
    });

    const netBalance = totalIncome - totalExpenses;

    res.status(200).json({
      success: true,
      summary: {
        totalIncome,
        totalExpenses,
        netBalance,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get category-wise totals
// @route   GET /api/dashboard/categories
// @access  Private (Viewer, Analyst, Admin)
const getCategoryTotals = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const matchStage = {};

    if (startDate || endDate) {
      matchStage.date = {};
      if (startDate) matchStage.date.$gte = new Date(startDate);
      if (endDate) matchStage.date.$lte = new Date(endDate);
    }

    const categoryTotals = await Record.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: {
            type: '$type',
            category: '$category',
          },
          total: { $sum: '$amount' },
        },
      },
      {
        $sort: { total: -1 },
      },
    ]);

    // Format response
    const formatted = {
      income: [],
      expense: [],
    };

    categoryTotals.forEach((item) => {
      formatted[item._id.type].push({
        category: item._id.category,
        total: item.total,
      });
    });

    res.status(200).json({
      success: true,
      categories: formatted,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get recent activity (last 10 records)
// @route   GET /api/dashboard/recent
// @access  Private (Viewer, Analyst, Admin)
const getRecentActivity = async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;
    const recentRecords = await Record.find()
      .sort({ date: -1 })
      .limit(parseInt(limit))
      .populate('createdBy', 'name');

    res.status(200).json({
      success: true,
      recent: recentRecords,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get monthly trends
// @route   GET /api/dashboard/trends
// @access  Private (Viewer, Analyst, Admin)
const getMonthlyTrends = async (req, res, next) => {
  try {
    const { months = 6 } = req.query;
    
    const dateLimit = new Date();
    dateLimit.setMonth(dateLimit.getMonth() - parseInt(months));

    const trends = await Record.aggregate([
      {
        $match: {
          date: { $gte: dateLimit },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            type: '$type',
          },
          total: { $sum: '$amount' },
        },
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 },
      },
    ]);

    // Format trends by month
    const monthlyData = {};
    trends.forEach((item) => {
      const key = `${item._id.year}-${String(item._id.month).padStart(2, '0')}`;
      if (!monthlyData[key]) {
        monthlyData[key] = {
          month: key,
          income: 0,
          expense: 0,
        };
      }
      if (item._id.type === 'income') {
        monthlyData[key].income = item.total;
      } else {
        monthlyData[key].expense = item.total;
      }
    });

    res.status(200).json({
      success: true,
      trends: Object.values(monthlyData),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get advanced insights (only for Analyst and Admin)
// @route   GET /api/dashboard/insights
// @access  Private (Analyst, Admin)
const getInsights = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const matchStage = {};

    if (startDate || endDate) {
      matchStage.date = {};
      if (startDate) matchStage.date.$gte = new Date(startDate);
      if (endDate) matchStage.date.$lte = new Date(endDate);
    }

    // Get top expense categories
    const topExpenseCategories = await Record.aggregate([
      { $match: { ...matchStage, type: 'expense' } },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
      { $limit: 5 },
    ]);

    // Get average transaction value
    const averages = await Record.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$type',
          averageAmount: { $avg: '$amount' },
          totalTransactions: { $sum: 1 },
        },
      },
    ]);

    const avgIncome = averages.find(a => a._id === 'income')?.averageAmount || 0;
    const avgExpense = averages.find(a => a._id === 'expense')?.averageAmount || 0;

    // Get total records count
    const totalRecords = await Record.countDocuments(matchStage);

    res.status(200).json({
      success: true,
      insights: {
        topExpenseCategories,
        averageIncomeValue: avgIncome,
        averageExpenseValue: avgExpense,
        totalTransactions: totalRecords,
        recommendation: avgExpense > avgIncome * 0.7 ? 'Your expenses are high compared to income. Consider reviewing spending.' : 'Healthy financial ratio.',
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSummary,
  getCategoryTotals,
  getRecentActivity,
  getMonthlyTrends,
  getInsights,
};