const mongoose = require('mongoose');
const { RENTAL_STATUSES } = require('../utils/constants');

const rentalRequestSchema = new mongoose.Schema(
  {
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      required: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    renter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    startDate: {
      type: Date,
      required: [true, 'Rental start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'Rental end date is required'],
      validate: {
        validator: function validateEndDate(value) {
          if (!this.startDate || !value) return true;
          return value > this.startDate;
        },
        message: 'Rental end date must be after start date',
      },
    },
    totalDays: {
      type: Number,
      required: true,
      min: [1, 'Rental duration must be at least 1 day'],
    },
    pricePerDay: {
      type: Number,
      required: true,
      min: [1, 'Price per day must be positive'],
    },
    rentalAmount: {
      type: Number,
      required: true,
      min: [0, 'Rental amount cannot be negative'],
    },
    securityDeposit: {
      type: Number,
      default: 0,
      min: [0, 'Security deposit cannot be negative'],
    },
    totalEstimatedAmount: {
      type: Number,
      required: true,
      min: [0, 'Total estimated amount cannot be negative'],
    },
    message: {
      type: String,
      trim: true,
      maxlength: [1000, 'Message cannot exceed 1000 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: RENTAL_STATUSES,
      default: 'Pending',
    },
  },
  {
    timestamps: true,
  }
);

rentalRequestSchema.index({ item: 1, status: 1, startDate: 1, endDate: 1 });
rentalRequestSchema.index({ renter: 1, createdAt: -1 });
rentalRequestSchema.index({ owner: 1, createdAt: -1 });

module.exports = mongoose.model('RentalRequest', rentalRequestSchema);
