const express = require('express');
const { body } = require('express-validator');
const { getProfile, updateProfile } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/profile', protect, getProfile);

router.put(
  '/profile',
  protect,
  [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 80 })
      .withMessage('Name must be 2–80 characters.'),
    body('phone')
      .optional()
      .trim()
      .isLength({ min: 7, max: 20 })
      .withMessage('Please provide a valid phone number.'),
    body('city').optional().trim().notEmpty().withMessage('City cannot be empty.'),
    body('address').optional().trim().notEmpty().withMessage('Address cannot be empty.'),
    body('newPassword')
      .optional({ checkFalsy: true })
      .isLength({ min: 6 })
      .withMessage('New password must be at least 6 characters.'),
    validate,
  ],
  updateProfile
);

module.exports = router;
