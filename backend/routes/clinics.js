const express = require('express');
const router = express.Router();
const { getClinics, getClinic, createClinic, updateClinic, deleteClinic, getClinicStats } = require('../controllers/clinicController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getClinics);
router.get('/:id', getClinic);
router.post('/', protect, authorize('admin', 'clinic_manager'), createClinic);
router.put('/:id', protect, authorize('admin', 'clinic_manager'), updateClinic);
router.delete('/:id', protect, authorize('admin'), deleteClinic);
router.get('/:id/stats', protect, authorize('admin', 'clinic_manager'), getClinicStats);

module.exports = router;
