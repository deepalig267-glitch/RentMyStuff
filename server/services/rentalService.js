const mongoose = require('mongoose');
const Item = require('../models/Item');
const RentalRequest = require('../models/RentalRequest');
const ApiError = require('../utils/ApiError');
const {
  parseUtcDate,
  getTodayUtc,
  calculateDaysBetween,
} = require('../utils/dateUtils');

/**
 * Execute work inside a MongoDB transaction when supported (replica sets / Atlas),
 * falling back gracefully to non-transactional execution on standalone servers.
 */
const runWithOptionalTransaction = async (workFn) => {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await workFn(session);
    });
    return result;
  } catch (err) {
    const isUnsupportedTx =
      err?.code === 20 ||
      err?.codeName === 'IllegalOperation' ||
      /Transaction numbers are only allowed on a replica set/i.test(err?.message || '');

    if (isUnsupportedTx) {
      return workFn(null);
    }
    throw err;
  } finally {
    await session.endSession();
  }
};

const findConflictingBooking = async (itemId, startDate, endDate, excludeRequestId = null, session = null) => {
  const query = {
    item: itemId,
    status: { $in: ['Accepted', 'Rented'] },
    startDate: { $lt: endDate },
    endDate: { $gt: startDate },
  };
  if (excludeRequestId) {
    query._id = { $ne: excludeRequestId };
  }
  const finder = RentalRequest.findOne(query);
  if (session) finder.session(session);
  return finder;
};

const syncItemAvailabilityStatus = async (itemId, session = null) => {
  const itemQuery = Item.findById(itemId);
  if (session) itemQuery.session(session);
  const item = await itemQuery;
  if (!item) return null;

  if (item.status === 'Unavailable') {
    return item;
  }

  const rentedQuery = RentalRequest.exists({ item: item._id, status: 'Rented' });
  if (session) rentedQuery.session(session);
  const hasRented = await rentedQuery;

  if (hasRented) {
    item.status = 'Rented';
    await item.save({ session: session || undefined });
    return item;
  }

  const acceptedQuery = RentalRequest.exists({ item: item._id, status: 'Accepted' });
  if (session) acceptedQuery.session(session);
  const hasAccepted = await acceptedQuery;

  item.status = hasAccepted ? 'Reserved' : 'Available';
  await item.save({ session: session || undefined });
  return item;
};

const createRentalRequest = async (renterUser, { itemId, startDate, endDate, message = '' }) => {
  const item = await Item.findById(itemId);
  if (!item) {
    throw new ApiError(404, 'Rental item not found.');
  }

  if (item.owner.toString() === renterUser._id.toString()) {
    throw new ApiError(400, 'You cannot send a rental request for your own item.');
  }

  if (item.status === 'Unavailable') {
    throw new ApiError(400, 'This item is currently unavailable for rent.');
  }

  const parsedStart = parseUtcDate(startDate);
  const parsedEnd = parseUtcDate(endDate);
  if (!parsedStart || !parsedEnd) {
    throw new ApiError(400, 'Please provide valid rental start and end dates.');
  }

  const today = getTodayUtc();
  if (parsedStart < today) {
    throw new ApiError(400, 'Past rental dates are not allowed.');
  }

  if (parsedEnd <= parsedStart) {
    throw new ApiError(400, 'Rental end date must be after rental start date.');
  }

  const availFrom = parseUtcDate(item.availableFrom);
  const availUntil = parseUtcDate(item.availableUntil);
  if (parsedStart < availFrom || parsedEnd > availUntil) {
    throw new ApiError(
      400,
      'Selected dates must fall within the item availability window.'
    );
  }

  const conflict = await findConflictingBooking(item._id, parsedStart, parsedEnd);
  if (conflict) {
    throw new ApiError(
      409,
      'This item already has an accepted or active booking during the selected dates.'
    );
  }

  const duplicateRequest = await RentalRequest.findOne({
    item: item._id,
    renter: renterUser._id,
    status: { $in: ['Pending', 'Accepted', 'Rented'] },
    startDate: { $lt: parsedEnd },
    endDate: { $gt: parsedStart },
  });

  if (duplicateRequest) {
    throw new ApiError(
      409,
      'You already have an active rental request for this item overlapping these dates.'
    );
  }

  const totalDays = calculateDaysBetween(parsedStart, parsedEnd);
  if (totalDays < 1) {
    throw new ApiError(400, 'Rental duration must be at least 1 day.');
  }

  const pricePerDay = item.pricePerDay;
  const rentalAmount = totalDays * pricePerDay;
  const securityDeposit = item.securityDeposit || 0;
  const totalEstimatedAmount = rentalAmount + securityDeposit;

  const created = await RentalRequest.create({
    item: item._id,
    owner: item.owner,
    renter: renterUser._id,
    startDate: parsedStart,
    endDate: parsedEnd,
    totalDays,
    pricePerDay,
    rentalAmount,
    securityDeposit,
    totalEstimatedAmount,
    message: (message || '').trim(),
    status: 'Pending',
  });

  return RentalRequest.findById(created._id)
    .populate('item', 'title category city images pricePerDay securityDeposit status')
    .populate('owner', 'name city')
    .populate('renter', 'name city');
};

const acceptRentalRequest = async (ownerUser, rentalId) =>
  runWithOptionalTransaction(async (session) => {
    const rentalQuery = RentalRequest.findById(rentalId);
    if (session) rentalQuery.session(session);
    const rental = await rentalQuery;

    if (!rental) {
      throw new ApiError(404, 'Rental request not found.');
    }

    if (rental.owner.toString() !== ownerUser._id.toString()) {
      throw new ApiError(403, 'Only the item owner can accept this rental request.');
    }

    if (rental.status !== 'Pending') {
      throw new ApiError(400, `Cannot accept a request with status '${rental.status}'.`);
    }

    const itemQuery = Item.findById(rental.item);
    if (session) itemQuery.session(session);
    const item = await itemQuery;

    if (!item) {
      throw new ApiError(404, 'Associated item no longer exists.');
    }

    if (item.status === 'Unavailable') {
      throw new ApiError(400, 'Item is currently marked Unavailable.');
    }

    const availFrom = parseUtcDate(item.availableFrom);
    const availUntil = parseUtcDate(item.availableUntil);
    if (rental.startDate < availFrom || rental.endDate > availUntil) {
      throw new ApiError(
        400,
        'Requested dates are no longer within the item availability period.'
      );
    }

    const conflict = await findConflictingBooking(
      rental.item,
      rental.startDate,
      rental.endDate,
      rental._id,
      session
    );

    if (conflict) {
      throw new ApiError(
        409,
        'Cannot accept request: another accepted or active rental overlaps these dates.'
      );
    }

    const updated = await RentalRequest.findOneAndUpdate(
      { _id: rental._id, status: 'Pending' },
      { $set: { status: 'Accepted' } },
      { new: true, session: session || undefined }
    );

    if (!updated) {
      throw new ApiError(409, 'Rental request status was modified concurrently.');
    }

    await syncItemAvailabilityStatus(item._id, session);

    const populatedQuery = RentalRequest.findById(updated._id)
      .populate('item', 'title category city images pricePerDay securityDeposit status')
      .populate('owner', 'name city phone email')
      .populate('renter', 'name city phone email');
    if (session) populatedQuery.session(session);
    return populatedQuery;
  });

const rejectRentalRequest = async (ownerUser, rentalId) => {
  const rental = await RentalRequest.findById(rentalId);
  if (!rental) {
    throw new ApiError(404, 'Rental request not found.');
  }

  if (rental.owner.toString() !== ownerUser._id.toString()) {
    throw new ApiError(403, 'Only the item owner can reject this rental request.');
  }

  if (rental.status !== 'Pending') {
    throw new ApiError(400, `Cannot reject a request with status '${rental.status}'.`);
  }

  rental.status = 'Rejected';
  await rental.save();

  return RentalRequest.findById(rental._id)
    .populate('item', 'title category city images pricePerDay securityDeposit status')
    .populate('owner', 'name city')
    .populate('renter', 'name city');
};

const cancelRentalRequest = async (renterUser, rentalId) => {
  const rental = await RentalRequest.findById(rentalId);
  if (!rental) {
    throw new ApiError(404, 'Rental request not found.');
  }

  if (rental.renter.toString() !== renterUser._id.toString()) {
    throw new ApiError(403, 'Only the renter who sent this request can cancel it.');
  }

  if (rental.status !== 'Pending') {
    throw new ApiError(400, `Only pending requests can be cancelled. Current status: '${rental.status}'.`);
  }

  rental.status = 'Cancelled';
  await rental.save();

  return RentalRequest.findById(rental._id)
    .populate('item', 'title category city images pricePerDay securityDeposit status')
    .populate('owner', 'name city')
    .populate('renter', 'name city');
};

const markRentalAsRented = async (ownerUser, rentalId) =>
  runWithOptionalTransaction(async (session) => {
    const rentalQuery = RentalRequest.findById(rentalId);
    if (session) rentalQuery.session(session);
    const rental = await rentalQuery;

    if (!rental) {
      throw new ApiError(404, 'Rental request not found.');
    }

    if (rental.owner.toString() !== ownerUser._id.toString()) {
      throw new ApiError(403, 'Only the item owner can mark this rental as rented.');
    }

    if (rental.status !== 'Accepted') {
      throw new ApiError(400, 'Only accepted rental requests can be marked as rented.');
    }

    const updated = await RentalRequest.findOneAndUpdate(
      { _id: rental._id, status: 'Accepted' },
      { $set: { status: 'Rented' } },
      { new: true, session: session || undefined }
    );

    if (!updated) {
      throw new ApiError(409, 'Rental request status was modified concurrently.');
    }

    await syncItemAvailabilityStatus(rental.item, session);

    const populatedQuery = RentalRequest.findById(updated._id)
      .populate('item', 'title category city images pricePerDay securityDeposit status')
      .populate('owner', 'name city phone email')
      .populate('renter', 'name city phone email');
    if (session) populatedQuery.session(session);
    return populatedQuery;
  });

const completeRental = async (ownerUser, rentalId) =>
  runWithOptionalTransaction(async (session) => {
    const rentalQuery = RentalRequest.findById(rentalId);
    if (session) rentalQuery.session(session);
    const rental = await rentalQuery;

    if (!rental) {
      throw new ApiError(404, 'Rental request not found.');
    }

    if (rental.owner.toString() !== ownerUser._id.toString()) {
      throw new ApiError(403, 'Only the item owner can mark this rental as completed.');
    }

    if (rental.status !== 'Rented') {
      throw new ApiError(400, 'Only active rented items can be marked as completed.');
    }

    const updated = await RentalRequest.findOneAndUpdate(
      { _id: rental._id, status: 'Rented' },
      { $set: { status: 'Completed' } },
      { new: true, session: session || undefined }
    );

    if (!updated) {
      throw new ApiError(409, 'Rental request status was modified concurrently.');
    }

    await syncItemAvailabilityStatus(rental.item, session);

    const populatedQuery = RentalRequest.findById(updated._id)
      .populate('item', 'title category city images pricePerDay securityDeposit status')
      .populate('owner', 'name city phone email')
      .populate('renter', 'name city phone email');
    if (session) populatedQuery.session(session);
    return populatedQuery;
  });

module.exports = {
  createRentalRequest,
  acceptRentalRequest,
  rejectRentalRequest,
  cancelRentalRequest,
  markRentalAsRented,
  completeRental,
  syncItemAvailabilityStatus,
};
