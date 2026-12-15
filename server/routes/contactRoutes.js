const express = require('express');
const { body } = require('express-validator');
const { submitContact } = require('../controllers/contactController');
const { validate } = require('../middleware/validateMiddleware');

const router = express.Router();

router.post(
  '/',
  [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2–80 characters.'),
    body('email').trim().isEmail().withMessage('Please provide a valid email address.'),
    body('subject').trim().isLength({ min: 3, max: 150 }).withMessage('Subject must be 3–150 characters.'),
    body('message').trim().isLength({ min: 10, max: 2000 }).withMessage('Message must be 10–2000 characters.'),
    validate,
  ],
  submitContact
);

module.exports = router;
