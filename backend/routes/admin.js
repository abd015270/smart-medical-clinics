const express = require('express');
const router = express.Router();
const { getDashboardStats, getUsers, toggleUserStatus, createDoctor } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));
router.get('/stats', getDashboardStats);
router.get('/users', getUsers);
router.put('/users/:id/toggle-status', toggleUserStatus);
router.post('/doctors', createDoctor);

module.exports = router;
