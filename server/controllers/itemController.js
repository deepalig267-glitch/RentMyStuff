const fs = require('fs');
const path = require('path');
const Item = require('../models/Item');
const RentalRequest = require('../models/RentalRequest');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { parseUtcDate } = require('../utils/dateUtils');
const { uploadsDir } = require('../config/multer');
const { ITEM_STATUSES } = require('../utils/constants');

const removeLocalUploadedFiles = (imagePaths = []) => {
  imagePaths.forEach((imgPath) => {
    if (typeof imgPath === 'string' && imgPath.startsWith('/uploads/item-')) {
      const filename = path.basename(imgPath);
      const fullPath = path.join(uploadsDir, filename);
      if (fs.existsSync(fullPath)) {
        fs.unlink(fullPath, () => {});
      }
    }
  });
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// @desc    Create a new rental item listing
// @route   POST /api/items
// @access  Private
const createItem = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    category,
    condition,
    pricePerDay,
    securityDeposit = 0,
    city,
    location,
    ownerContact,
    availableFrom,
    availableUntil,
    status = 'Available',
  } = req.body;

  const parsedFrom = parseUtcDate(availableFrom);
  const parsedUntil = parseUtcDate(availableUntil);

  if (!parsedFrom || !parsedUntil) {
    if (req.files?.length) {
      removeLocalUploadedFiles(req.files.map((f) => `/uploads/${f.filename}`));
    }
    throw new ApiError(400, 'Valid availableFrom and availableUntil dates are required.');
  }

  if (parsedUntil < parsedFrom) {
    if (req.files?.length) {
      removeLocalUploadedFiles(req.files.map((f) => `/uploads/${f.filename}`));
    }
    throw new ApiError(400, 'Available until date must be on or after available from date.');
  }

  const uploadedImages = (req.files || []).map((file) => `/uploads/${file.filename}`);

  const item = await Item.create({
    title: title.trim(),
    description: description.trim(),
    category,
    condition,
    images: uploadedImages,
    pricePerDay: Number(pricePerDay),
    securityDeposit: Number(securityDeposit) || 0,
    city: city.trim(),
    location: location.trim(),
    ownerContact: ownerContact ? ownerContact.trim() : req.user.phone,
    owner: req.user._id,
    availableFrom: parsedFrom,
    availableUntil: parsedUntil,
    status: ITEM_STATUSES.includes(status) ? status : 'Available',
  });

  const populated = await item.populate('owner', 'name city');

  res.status(201).json({
    success: true,
    message: 'Item listed successfully.',
    item: populated,
  });
});

// @desc    Get all items with search, filter, sort, pagination
// @route   GET /api/items
// @access  Public
const getItems = asyncHandler(async (req, res) => {
  const {
    search,
    q,
    keyword,
    category,
    city,
    minPrice,
    maxPrice,
    condition,
    status,
    availability,
    sort = 'newest',
    page = 1,
    limit = 12,
  } = req.query;

  const filter = {};

  const searchTerm = (search || q || keyword || '').trim();
  if (searchTerm) {
    const regex = new RegExp(escapeRegex(searchTerm), 'i');
    filter.$or = [
      { title: regex },
      { description: regex },
      { category: regex },
      { city: regex },
      { location: regex },
    ];
  }

  if (category && category !== 'All') {
    filter.category = category;
  }

  if (city && city.trim() && city.trim() !== 'All') {
    filter.city = new RegExp(escapeRegex(city.trim()), 'i');
  }

  if (condition && condition !== 'All') {
    filter.condition = condition;
  }

  const targetStatus = status || availability;
  if (targetStatus && targetStatus !== 'All') {
    filter.status = targetStatus;
  }

  if (minPrice !== undefined && minPrice !== '') {
    const parsedMin = Number(minPrice);
    if (!Number.isNaN(parsedMin) && parsedMin >= 0) {
      filter.pricePerDay = { ...filter.pricePerDay, $gte: parsedMin };
    }
  }

  if (maxPrice !== undefined && maxPrice !== '') {
    const parsedMax = Number(maxPrice);
    if (!Number.isNaN(parsedMax) && parsedMax >= 0) {
      filter.pricePerDay = { ...filter.pricePerDay, $lte: parsedMax };
    }
  }

  let sortOption = { createdAt: -1 };
  if (sort === 'lowest' || sort === 'price_asc') {
    sortOption = { pricePerDay: 1, createdAt: -1 };
  } else if (sort === 'highest' || sort === 'price_desc') {
    sortOption = { pricePerDay: -1, createdAt: -1 };
  } else if (sort === 'newest') {
    sortOption = { createdAt: -1 };
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [items, total, cities] = await Promise.all([
    Item.find(filter)
      .select('-ownerContact')
      .populate('owner', 'name city')
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Item.countDocuments(filter),
    Item.distinct('city'),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limitNum));

  res.status(200).json({
    success: true,
    items,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages,
    },
    cities: cities.filter(Boolean).sort(),
  });
});

// @desc    Get public platform stats & featured highlights for homepage
// @route   GET /api/items/stats
// @access  Public
const getPublicStats = asyncHandler(async (_req, res) => {
  const User = require('../models/User');
  const [totalItems, availableItems, totalUsers, completedRentals, categoryCounts] =
    await Promise.all([
      Item.countDocuments(),
      Item.countDocuments({ status: 'Available' }),
      User.countDocuments({ role: 'user' }),
      RentalRequest.countDocuments({ status: 'Completed' }),
      Item.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
      ]),
    ]);

  res.status(200).json({
    success: true,
    stats: {
      totalItems,
      availableItems,
      totalUsers,
      completedRentals,
      categoryCounts: categoryCounts.reduce((acc, entry) => {
        acc[entry._id] = entry.count;
        return acc;
      }, {}),
    },
  });
});

// @desc    Get logged-in user's listed items
// @route   GET /api/items/my-items
// @access  Private
const getMyItems = asyncHandler(async (req, res) => {
  const items = await Item.find({ owner: req.user._id })
    .sort({ createdAt: -1 })
    .lean();

  const itemIds = items.map((item) => item._id);
  const requestStats = await RentalRequest.aggregate([
    { $match: { item: { $in: itemIds } } },
    {
      $group: {
        _id: { item: '$item', status: '$status' },
        count: { $sum: 1 },
      },
    },
  ]);

  const countsMap = {};
  requestStats.forEach((entry) => {
    const id = entry._id.item.toString();
    if (!countsMap[id]) countsMap[id] = {};
    countsMap[id][entry._id.status] = entry.count;
  });

  const enriched = items.map((item) => ({
    ...item,
    requestCounts: countsMap[item._id.toString()] || {},
  }));

  res.status(200).json({
    success: true,
    items: enriched,
  });
});

// @desc    Get single item details by ID
// @route   GET /api/items/:id
// @access  Public (contact details gated)
const getItemById = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id)
    .populate('owner', 'name city phone email')
    .lean();

  if (!item) {
    throw new ApiError(404, 'Item not found.');
  }

  let canViewContact = false;
  if (req.user) {
    const isOwner = item.owner._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (isOwner || isAdmin) {
      canViewContact = true;
    } else {
      const approvedRequest = await RentalRequest.findOne({
        item: item._id,
        renter: req.user._id,
        status: { $in: ['Accepted', 'Rented', 'Completed'] },
      }).lean();
      if (approvedRequest) {
        canViewContact = true;
      }
    }
  }

  const bookedRanges = await RentalRequest.find({
    item: item._id,
    status: { $in: ['Accepted', 'Rented'] },
  })
    .select('startDate endDate status')
    .sort({ startDate: 1 })
    .lean();

  const responseItem = {
    ...item,
    owner: {
      _id: item.owner._id,
      name: item.owner.name,
      city: item.owner.city,
      ...(canViewContact
        ? { phone: item.owner.phone, email: item.owner.email }
        : {}),
    },
    ownerContact: canViewContact ? item.ownerContact || item.owner.phone : null,
    canViewContact,
    bookedRanges,
  };

  res.status(200).json({
    success: true,
    item: responseItem,
  });
});

// @desc    Update an item listing
// @route   PUT /api/items/:id
// @access  Private (Owner or Admin)
const updateItem = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) {
    if (req.files?.length) {
      removeLocalUploadedFiles(req.files.map((f) => `/uploads/${f.filename}`));
    }
    throw new ApiError(404, 'Item not found.');
  }

  const isOwner = item.owner.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    if (req.files?.length) {
      removeLocalUploadedFiles(req.files.map((f) => `/uploads/${f.filename}`));
    }
    throw new ApiError(403, 'You are not authorized to edit this item.');
  }

  const {
    title,
    description,
    category,
    condition,
    pricePerDay,
    securityDeposit,
    city,
    location,
    ownerContact,
    availableFrom,
    availableUntil,
    status,
    existingImages,
  } = req.body;

  const nextFrom = availableFrom ? parseUtcDate(availableFrom) : item.availableFrom;
  const nextUntil = availableUntil ? parseUtcDate(availableUntil) : item.availableUntil;

  if (!nextFrom || !nextUntil || nextUntil < nextFrom) {
    if (req.files?.length) {
      removeLocalUploadedFiles(req.files.map((f) => `/uploads/${f.filename}`));
    }
    throw new ApiError(400, 'Available until date must be on or after available from date.');
  }

  let keptImages = item.images;
  if (existingImages !== undefined) {
    let parsedExisting = existingImages;
    if (typeof existingImages === 'string') {
      try {
        parsedExisting = JSON.parse(existingImages);
      } catch (_e) {
        parsedExisting = existingImages ? existingImages.split(',').map((s) => s.trim()) : [];
      }
    }
    if (Array.isArray(parsedExisting)) {
      keptImages = parsedExisting.filter((img) => item.images.includes(img));
    }
  }

  const newUploadedImages = (req.files || []).map((file) => `/uploads/${file.filename}`);
  const combinedImages = [...keptImages, ...newUploadedImages].slice(0, 5);

  const removedImages = item.images.filter((img) => !combinedImages.includes(img));

  if (title !== undefined) item.title = title.trim();
  if (description !== undefined) item.description = description.trim();
  if (category !== undefined) item.category = category;
  if (condition !== undefined) item.condition = condition;
  if (pricePerDay !== undefined) item.pricePerDay = Number(pricePerDay);
  if (securityDeposit !== undefined) item.securityDeposit = Number(securityDeposit) || 0;
  if (city !== undefined) item.city = city.trim();
  if (location !== undefined) item.location = location.trim();
  if (ownerContact !== undefined) item.ownerContact = ownerContact.trim();
  if (status !== undefined && ITEM_STATUSES.includes(status)) item.status = status;
  item.availableFrom = nextFrom;
  item.availableUntil = nextUntil;
  item.images = combinedImages;

  await item.save();
  removeLocalUploadedFiles(removedImages);

  const populated = await item.populate('owner', 'name city');

  res.status(200).json({
    success: true,
    message: 'Item updated successfully.',
    item: populated,
  });
});

// @desc    Update item availability status and dates
// @route   PATCH /api/items/:id/availability
// @access  Private (Owner or Admin)
const updateItemAvailability = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) {
    throw new ApiError(404, 'Item not found.');
  }

  const isOwner = item.owner.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'You are not authorized to update this item availability.');
  }

  const { status, availableFrom, availableUntil } = req.body;

  if (status && !ITEM_STATUSES.includes(status)) {
    throw new ApiError(400, 'Invalid availability status.');
  }

  const nextFrom = availableFrom ? parseUtcDate(availableFrom) : item.availableFrom;
  const nextUntil = availableUntil ? parseUtcDate(availableUntil) : item.availableUntil;

  if (!nextFrom || !nextUntil || nextUntil < nextFrom) {
    throw new ApiError(400, 'Available until date must be on or after available from date.');
  }

  if (status) item.status = status;
  item.availableFrom = nextFrom;
  item.availableUntil = nextUntil;

  await item.save();

  res.status(200).json({
    success: true,
    message: 'Item availability updated successfully.',
    item,
  });
});

// @desc    Delete an item listing
// @route   DELETE /api/items/:id
// @access  Private (Owner or Admin)
const deleteItem = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) {
    throw new ApiError(404, 'Item not found.');
  }

  const isOwner = item.owner.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'You are not authorized to delete this item.');
  }

  const activeBookingsCount = await RentalRequest.countDocuments({
    item: item._id,
    status: { $in: ['Accepted', 'Rented'] },
  });

  if (activeBookingsCount > 0 && !isAdmin) {
    throw new ApiError(
      400,
      'Cannot delete an item with accepted or active rentals. Complete or resolve active rentals first.'
    );
  }

  await RentalRequest.deleteMany({ item: item._id });
  removeLocalUploadedFiles(item.images);
  await item.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Item deleted successfully.',
  });
});

module.exports = {
  createItem,
  getItems,
  getPublicStats,
  getMyItems,
  getItemById,
  updateItem,
  updateItemAvailability,
  deleteItem,
  removeLocalUploadedFiles,
};
