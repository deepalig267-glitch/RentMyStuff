const express = require('express');
const {
  getDashboard,
  getUsers,
  getItems,
  getRentals,
  deleteUser,
  deleteItem,
} = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboard);
router.get('/users', getUsers);
router.get('/items', getItems);
router.get('/rentals', getRentals);
router.delete('/users/:id', deleteUser);
router.delete('/items/:id', deleteItem);

module.exports = router;
