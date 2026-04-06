const express = require('express');
const { body } = require('express-validator');
const {
  getRecords,
  getRecordById,
  createRecord,
  updateRecord,
  deleteRecord,
} = require('../controllers/recordController');
const { protect } = require('../middleware/authMiddleware');
const { restrictTo } = require('../middleware/roleMiddleware');
const { validate } = require('../middleware/validateMiddleware');

const router = express.Router();

// All record routes require authentication
router.use(protect);

// Validation rules for record
const recordValidation = [
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
  body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  body('category').notEmpty().withMessage('Category is required').trim(),
  body('date').optional().isISO8601().withMessage('Invalid date format'),
  body('description').optional().isLength({ max: 500 }).withMessage('Description too long'),
];

// Viewer and Analyst can view records
router.get('/', getRecords);
router.get('/:id', getRecordById);

// Admin only routes for modifications
router.use(restrictTo('admin'));
router.post('/', recordValidation, validate, createRecord);
router.put('/:id', recordValidation, validate, updateRecord);
router.delete('/:id', deleteRecord);

module.exports = router;