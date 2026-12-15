const RentalRequest = require('../models/RentalRequest');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const rentalService = require('../services/rentalService');

const sanitizeRentalForRenter = (rentalDoc) => {
  const rental = rentalDoc.toObject ? rentalDoc.toObject() : { ...rentalDoc };
  const canShareContact = ['Accepted', 'Rented', 'Completed'].includes(rental.status);
  if (rental.owner && !canShareContact) {
    rental.owner = {
      _id: rental.owner._id,
      name: rental.owner.name,
      city: rental.owner.city,
    };
  }
  if (rental.item && !canShareContact) {
    delete rental.item.ownerContact;
  }
  return rental;
};

// @desc    Create a new rental request
// @route   POST /api/rentals
// @access  Private
const createRental = asyncHandler(async (req, res) => {
  const rental = await rentalService.createRentalRequest(req.user, req.body);

  res.status(201).json({
    success: true,
    message: 'Rental request submitted successfully.',
    rental,
  });
});

// @desc    Get rental requests sent by logged-in renter
// @route   GET /api/rentals/my-requests
// @access  Private
const getMyRequests = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = { renter: req.user._id };
  if (status && status !== 'All') {
    filter.status = status;
  }

  const requests = await RentalRequest.find(filter)
    .populate('item', 'title category city location images pricePerDay securityDeposit status ownerContact')
    .populate('owner', 'name city phone email')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    requests: requests.map(sanitizeRentalForRenter),
  });
});

// @desc    Get rental requests received by logged-in owner
// @route   GET /api/rentals/received
// @access  Private
const getReceivedRequests = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = { owner: req.user._id };
  if (status && status !== 'All') {
    filter.status = status;
  }

  const requests = await RentalRequest.find(filter)
    .populate('item', 'title category city location images pricePerDay securityDeposit status')
    .populate('renter', 'name city phone email')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    requests,
  });
});

// @desc    Get single rental request by ID
// @route   GET /api/rentals/:id
// @access  Private (Renter, Owner, or Admin)
const getRentalById = asyncHandler(async (req, res) => {
  const rental = await RentalRequest.findById(req.params.id)
    .populate('item', 'title category city location images pricePerDay securityDeposit status ownerContact')
    .populate('owner', 'name city phone email')
    .populate('renter', 'name city phone email');

  if (!rental) {
    throw new ApiError(404, 'Rental request not found.');
  }

  const userId = req.user._id.toString();
  const isOwner = rental.owner._id.toString() === userId;
  const isRenter = rental.renter._id.toString() === userId;
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isRenter && !isAdmin) {
    throw new ApiError(403, 'You are not authorized to view this rental request.');
  }

  const payload = isRenter && !isOwner && !isAdmin ? sanitizeRentalForRenter(rental) : rental;

  res.status(200).json({
    success: true,
    rental: payload,
  });
});

// @desc    Accept a pending rental request
// @route   PUT /api/rentals/:id/accept
// @access  Private (Owner)
const acceptRental = asyncHandler(async (req, res) => {
  const rental = await rentalService.acceptRentalRequest(req.user, req.params.id);
  res.status(200).json({
    success: true,
    message: 'Rental request accepted and item reserved for the requested dates.',
    rental,
  });
});

// @desc    Reject a pending rental request
// @route   PUT /api/rentals/:id/reject
// @access  Private (Owner)
const rejectRental = asyncHandler(async (req, res) => {
  const rental = await rentalService.rejectRentalRequest(req.user, req.params.id);
  res.status(200).json({
    success: true,
    message: 'Rental request rejected.',
    rental,
  });
});

// @desc    Cancel a pending rental request
// @route   PUT /api/rentals/:id/cancel
// @access  Private (Renter)
const cancelRental = asyncHandler(async (req, res) => {
  const rental = await rentalService.cancelRentalRequest(req.user, req.params.id);
  res.status(200).json({
    success: true,
    message: 'Rental request cancelled.',
    rental,
  });
});

// @desc    Mark an accepted rental as Rented
// @route   PUT /api/rentals/:id/mark-rented
// @access  Private (Owner)
const markAsRented = asyncHandler(async (req, res) => {
  const rental = await rentalService.markRentalAsRented(req.user, req.params.id);
  res.status(200).json({
    success: true,
    message: 'Item marked as Rented.',
    rental,
  });
});

// @desc    Mark an active rental as Completed
// @route   PUT /api/rentals/:id/complete
// @access  Private (Owner)
const completeRental = asyncHandler(async (req, res) => {
  const rental = await rentalService.completeRental(req.user, req.params.id);
  res.status(200).json({
    success: true,
    message: 'Rental marked as Completed and item availability updated.',
    rental,
  });
});

module.exports = {
  createRental,
  getMyRequests,
  getReceivedRequests,
  getRentalById,
  acceptRental,
  rejectRental,
  cancelRental,
  markAsRented,
  completeRental,
};
