const express = require('express');
const { body } = require('express-validator');
const {
  createItem,
  getItems,
  getPublicStats,
  getMyItems,
  getItemById,
  updateItem,
  updateItemAvailability,
  deleteItem,
} = require('../controllers/itemController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validateMiddleware');
const { uploadItemImages } = require('../config/multer');
const { CATEGORIES, ITEM_CONDITIONS, ITEM_STATUSES } = require('../utils/constants');

const router = express.Router();

const itemValidationRules = [
  body('title')
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage('Item name must be 2–120 characters.'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be 10–2000 characters.'),
  body('category')
    .isIn(CATEGORIES)
    .withMessage('Please select a valid category.'),
  body('condition')
    .isIn(ITEM_CONDITIONS)
    .withMessage('Please select a valid item condition.'),
  body('pricePerDay')
    .isFloat({ min: 1 })
    .withMessage('Rental price per day must be at least 1.'),
  body('securityDeposit')
    .optional({ checkFalsy: true })
    .isFloat({ min: 0 })
    .withMessage('Security deposit cannot be negative.'),
  body('city').trim().notEmpty().withMessage('City is required.'),
  body('location').trim().notEmpty().withMessage('Full location is required.'),
  body('availableFrom').notEmpty().withMessage('Available from date is required.'),
  body('availableUntil').notEmpty().withMessage('Available until date is required.'),
  body('status')
    .optional()
    .isIn(ITEM_STATUSES)
    .withMessage('Invalid item availability status.'),
];

router.get('/', getItems);
router.get('/stats', getPublicStats);
router.get('/my-items', protect, getMyItems);
router.get('/:id', optionalAuth, getItemById);

router.post(
  '/',
  protect,
  uploadItemImages.array('images', 5),
  [...itemValidationRules, validate],
  createItem
);

router.put(
  '/:id',
  protect,
  uploadItemImages.array('images', 5),
  [
    body('title')
      .optional()
      .trim()
      .isLength({ min: 2, max: 120 })
      .withMessage('Item name must be 2–120 characters.'),
    body('description')
      .optional()
      .trim()
      .isLength({ min: 10, max: 2000 })
      .withMessage('Description must be 10–2000 characters.'),
    body('category')
      .optional()
      .isIn(CATEGORIES)
      .withMessage('Please select a valid category.'),
    body('condition')
      .optional()
      .isIn(ITEM_CONDITIONS)
      .withMessage('Please select a valid item condition.'),
    body('pricePerDay')
      .optional()
      .isFloat({ min: 1 })
      .withMessage('Rental price per day must be at least 1.'),
    body('securityDeposit')
      .optional({ checkFalsy: true })
      .isFloat({ min: 0 })
      .withMessage('Security deposit cannot be negative.'),
    body('status')
      .optional()
      .isIn(ITEM_STATUSES)
      .withMessage('Invalid item availability status.'),
    validate,
  ],
  updateItem
);

router.patch(
  '/:id/availability',
  protect,
  [
    body('status')
      .optional()
      .isIn(ITEM_STATUSES)
      .withMessage('Invalid availability status.'),
    validate,
  ],
  updateItemAvailability
);

router.delete('/:id', protect, deleteItem);

module.exports = router;
