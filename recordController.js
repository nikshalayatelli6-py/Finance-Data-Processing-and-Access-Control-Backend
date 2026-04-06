const Record = require('../models/Record');
const AppError = require('../utils/AppError');

// @desc    Get all records with filtering
// @route   GET /api/records
// @access  Private (Viewer, Analyst, Admin)
const getRecords = async (req, res, next) => {
  try {
    const { type, category, startDate, endDate, page = 1, limit = 10 } = req.query;
    
    const query = {};

    // Apply filters
    if (type && ['income', 'expense'].includes(type)) {
      query.type = type;
    }

    if (category) {
      query.category = category;
    }

    if (startDate || endDate) {
      query.date = {};
      if (startDate) {
        query.date.$gte = new Date(startDate);
      }
      if (endDate) {
        query.date.$lte = new Date(endDate);
      }
    }

    // Pagination
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const records = await Record.find(query)
      .sort({ date: -1 })
      .skip(skip)
      .limit(limitNum)
      .populate('createdBy', 'name email');

    const total = await Record.countDocuments(query);

    res.status(200).json({
      success: true,
      count: records.length,
      total,
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
      records,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single record
// @route   GET /api/records/:id
// @access  Private (Viewer, Analyst, Admin)
const getRecordById = async (req, res, next) => {
  try {
    const record = await Record.findById(req.params.id).populate('createdBy', 'name email');
    
    if (!record) {
      return next(new AppError('Record not found', 404));
    }

    res.status(200).json({
      success: true,
      record,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new record
// @route   POST /api/records
// @access  Private/Admin only
const createRecord = async (req, res, next) => {
  try {
    const { amount, type, category, date, description } = req.body;

    const record = await Record.create({
      amount,
      type,
      category,
      date,
      description,
      createdBy: req.user.id,
    });

    res.status(201).json({
      success: true,
      record,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update record
// @route   PUT /api/records/:id
// @access  Private/Admin only
const updateRecord = async (req, res, next) => {
  try {
    const { amount, type, category, date, description } = req.body;

    let record = await Record.findById(req.params.id);

    if (!record) {
      return next(new AppError('Record not found', 404));
    }

    record = await Record.findByIdAndUpdate(
      req.params.id,
      { amount, type, category, date, description },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      record,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete record
// @route   DELETE /api/records/:id
// @access  Private/Admin only
const deleteRecord = async (req, res, next) => {
  try {
    const record = await Record.findById(req.params.id);

    if (!record) {
      return next(new AppError('Record not found', 404));
    }

    await record.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Record deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRecords,
  getRecordById,
  createRecord,
  updateRecord,
  deleteRecord,
};