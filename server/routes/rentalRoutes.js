const express = require('express');
const { body } = require('express-validator');
const {
  createRental,
  getMyRequests,
  getReceivedRequests,
  getRentalById,
  acceptRental,
  rejectRental,
  cancelRental,
  markAsRented,
  completeRental,
} = require('../controllers/rentalController');
const { protect } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.post(
  '/',
  [
    body('itemId').isMongoId().withMessage('Valid item ID is required.'),
    body('startDate').notEmpty().withMessage('Rental start date is required.'),
    body('endDate').notEmpty().withMessage('Rental end date is required.'),
    body('message')
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Message cannot exceed 1000 characters.'),
    validate,
  ],
  createRental
);

router.get('/my-requests', getMyRequests);
router.get('/received', getReceivedRequests);
router.get('/:id', getRentalById);
router.put('/:id/accept', acceptRental);
router.put('/:id/reject', rejectRental);
router.put('/:id/cancel', cancelRental);
router.put('/:id/mark-rented', markAsRented);
router.put('/:id/complete', completeRental);

module.exports = router;
