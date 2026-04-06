const express = require('express');
const { body } = require('express-validator');
const {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  createUser,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { restrictTo } = require('../middleware/roleMiddleware');
const { validate } = require('../middleware/validateMiddleware');

const router = express.Router();

// All user routes are protected and require admin access
router.use(protect);
router.use(restrictTo('admin'));

const createUserValidation = [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').optional().isIn(['viewer', 'analyst', 'admin']).withMessage('Invalid role'),
  body('status').optional().isIn(['active', 'inactive']).withMessage('Invalid status'),
];

const updateUserValidation = [
  body('name').optional().trim(),
  body('email').optional().isEmail().withMessage('Valid email is required'),
  body('role').optional().isIn(['viewer', 'analyst', 'admin']).withMessage('Invalid role'),
  body('status').optional().isIn(['active', 'inactive']).withMessage('Invalid status'),
];

router.route('/')
  .get(getAllUsers)
  .post(createUserValidation, validate, createUser);

router.route('/:id')
  .get(getUserById)
  .put(updateUserValidation, validate, updateUser)
  .delete(deleteUser);

module.exports = router;