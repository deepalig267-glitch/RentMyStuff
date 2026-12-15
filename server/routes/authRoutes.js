const express = require('express');
const { body } = require('express-validator');
const { register, login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validateMiddleware');

const router = express.Router();

router.post(
  '/register',
  [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Full name must be 2–80 characters.'),
    body('email').trim().isEmail().withMessage('Please provide a valid email address.'),
    body('phone').trim().isLength({ min: 7, max: 20 }).withMessage('Please provide a valid phone number.'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
    body('confirmPassword')
      .notEmpty()
      .withMessage('Confirm Password is required.')
      .custom((value, { req }) => value === req.body.password)
      .withMessage('Password and Confirm Password do not match.'),
    body('city').trim().notEmpty().withMessage('City is required.'),
    body('address').trim().notEmpty().withMessage('Address is required.'),
    validate,
  ],
  register
);

router.post(
  '/login',
  [
    body('email').trim().isEmail().withMessage('Please provide a valid email address.'),
    body('password').notEmpty().withMessage('Password is required.'),
    validate,
  ],
  login
);

router.get('/me', protect, getMe);

module.exports = router;
