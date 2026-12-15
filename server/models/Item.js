const mongoose = require('mongoose');
const { CATEGORIES, ITEM_CONDITIONS, ITEM_STATUSES } = require('../utils/constants');

const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Item name is required'],
      trim: true,
      minlength: [2, 'Item name must be at least 2 characters'],
      maxlength: [120, 'Item name cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: CATEGORIES,
        message: 'Please select a valid category',
      },
    },
    condition: {
      type: String,
      required: [true, 'Item condition is required'],
      enum: {
        values: ITEM_CONDITIONS,
        message: 'Please select a valid item condition',
      },
    },
    images: {
      type: [String],
      default: [],
    },
    pricePerDay: {
      type: Number,
      required: [true, 'Rental price per day is required'],
      min: [1, 'Rental price per day must be at least 1'],
    },
    securityDeposit: {
      type: Number,
      default: 0,
      min: [0, 'Security deposit cannot be negative'],
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      maxlength: [80, 'City cannot exceed 80 characters'],
    },
    location: {
      type: String,
      required: [true, 'Full location is required'],
      trim: true,
      maxlength: [250, 'Full location cannot exceed 250 characters'],
    },
    ownerContact: {
      type: String,
      trim: true,
      maxlength: [120, 'Contact info cannot exceed 120 characters'],
      default: '',
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    availableFrom: {
      type: Date,
      required: [true, 'Available from date is required'],
    },
    availableUntil: {
      type: Date,
      required: [true, 'Available until date is required'],
      validate: {
        validator: function validateAvailableUntil(value) {
          if (!this.availableFrom || !value) return true;
          return value >= this.availableFrom;
        },
        message: 'Available until date must be on or after available from date',
      },
    },
    status: {
      type: String,
      enum: {
        values: ITEM_STATUSES,
        message: 'Invalid item availability status',
      },
      default: 'Available',
    },
  },
  {
    timestamps: true,
  }
);

itemSchema.index({ category: 1, city: 1, status: 1, pricePerDay: 1 });
itemSchema.index({ owner: 1, createdAt: -1 });
itemSchema.index({ createdAt: -1 });
itemSchema.index({ title: 'text', description: 'text', city: 'text', location: 'text' });

module.exports = mongoose.model('Item', itemSchema);
