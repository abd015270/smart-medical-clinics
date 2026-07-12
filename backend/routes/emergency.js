const express = require('express');
const router = express.Router();
const { createEmergency, getMyEmergencies, getClinicEmergencies, updateEmergencyStatus } = require('../controllers/emergencyController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('patient'), createEmergency);
router.get('/my', protect, authorize('patient'), getMyEmergencies);
router.get('/clinic/:clinicId', protect, authorize('clinic_manager', 'admin'), getClinicEmergencies);
router.put('/:id/status', protect, authorize('clinic_manager', 'admin'), updateEmergencyStatus);

module.exports = router;
