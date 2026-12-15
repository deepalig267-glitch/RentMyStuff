const User = require('../models/User');
const Item = require('../models/Item');
const RentalRequest = require('../models/RentalRequest');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { removeLocalUploadedFiles } = require('./itemController');

// @desc    Admin dashboard statistics & recent activity
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getDashboard = asyncHandler(async (_req, res) => {
  const [
    totalUsers,
    totalItems,
    availableItems,
    totalRentalRequests,
    pendingRequests,
    acceptedRentals,
    activeRentedCount,
    completedRentals,
    recentRentals,
    recentItems,
  ] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    Item.countDocuments(),
    Item.countDocuments({ status: 'Available' }),
    RentalRequest.countDocuments(),
    RentalRequest.countDocuments({ status: 'Pending' }),
    RentalRequest.countDocuments({ status: 'Accepted' }),
    RentalRequest.countDocuments({ status: 'Rented' }),
    RentalRequest.countDocuments({ status: 'Completed' }),
    RentalRequest.find()
      .populate('item', 'title category city pricePerDay')
      .populate('owner', 'name email')
      .populate('renter', 'name email')
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
    Item.find()
      .populate('owner', 'name city')
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
  ]);

  res.status(200).json({
    success: true,
    stats: {
      totalUsers,
      totalItems,
      availableItems,
      totalRentalRequests,
      pendingRequests,
      activeRentals: acceptedRentals + activeRentedCount,
      rentedOutNow: activeRentedCount,
      completedRentals,
    },
    recentRentals,
    recentItems,
  });
});

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
const getUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 }).lean();

  const [itemCounts, rentalCounts] = await Promise.all([
    Item.aggregate([{ $group: { _id: '$owner', count: { $sum: 1 } } }]),
    RentalRequest.aggregate([{ $group: { _id: '$renter', count: { $sum: 1 } } }]),
  ]);

  const itemMap = new Map(itemCounts.map((e) => [e._id.toString(), e.count]));
  const rentalMap = new Map(rentalCounts.map((e) => [e._id.toString(), e.count]));

  const enriched = users.map((u) => ({
    ...u,
    itemsCount: itemMap.get(u._id.toString()) || 0,
    rentalsCount: rentalMap.get(u._id.toString()) || 0,
  }));

  res.status(200).json({
    success: true,
    users: enriched,
  });
});

// @desc    Get all items for admin moderation
// @route   GET /api/admin/items
// @access  Private/Admin
const getItems = asyncHandler(async (_req, res) => {
  const items = await Item.find()
    .populate('owner', 'name email city phone')
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({
    success: true,
    items,
  });
});

// @desc    Get all rental requests for admin monitoring
// @route   GET /api/admin/rentals
// @access  Private/Admin
const getRentals = asyncHandler(async (_req, res) => {
  const rentals = await RentalRequest.find()
    .populate('item', 'title category city pricePerDay status')
    .populate('owner', 'name email city')
    .populate('renter', 'name email city')
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({
    success: true,
    rentals,
  });
});

// @desc    Delete a user account and clean up their listings/requests
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  if (user._id.toString() === req.user._id.toString()) {
    throw new ApiError(400, 'Administrators cannot delete their own account.');
  }

  const userItems = await Item.find({ owner: user._id });
  userItems.forEach((item) => removeLocalUploadedFiles(item.images));

  await Promise.all([
    Item.deleteMany({ owner: user._id }),
    RentalRequest.deleteMany({ $or: [{ owner: user._id }, { renter: user._id }] }),
  ]);

  await user.deleteOne();

  res.status(200).json({
    success: true,
    message: 'User account and associated data removed successfully.',
  });
});

// @desc    Delete an inappropriate or flagged item listing
// @route   DELETE /api/admin/items/:id
// @access  Private/Admin
const deleteItem = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) {
    throw new ApiError(404, 'Item not found.');
  }

  await RentalRequest.deleteMany({ item: item._id });
  removeLocalUploadedFiles(item.images);
  await item.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Item listing removed by administrator.',
  });
});

module.exports = {
  getDashboard,
  getUsers,
  getItems,
  getRentals,
  deleteUser,
  deleteItem,
};
