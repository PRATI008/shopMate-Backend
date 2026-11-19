const express = require('express');
const router = express.Router();
const {
  getAdminOverview,
  getAllUsers,
  toggleUserStatus
} = require('../controllers/adminController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// In production, protect admin routes: protect, authorizeRoles('admin')
router.get('/overview', getAdminOverview);
router.get('/users', getAllUsers);
router.put('/users/toggle-block/:id', toggleUserStatus);

module.exports = router;

