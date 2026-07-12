const express = require('express');
const router = express.Router();
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const { protect, authorize } = require('../middleware/auth');

router.get('/', async (req, res, next) => {
  try {
    const { specialty, clinic } = req.query;
    const query = { isAvailable: true };
    if (specialty) query.specialty = specialty;
    if (clinic) query.clinic = clinic;
    const doctors = await Doctor.find(query)
      .populate('user', 'firstName lastName avatar')
      .populate('specialty', 'name icon color')
      .populate('clinic', 'name');
    res.json({ success: true, data: doctors });
  } catch(err) { next(err); }
});

router.get('/my-profile', protect, authorize('doctor'), async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id })
      .populate('specialty', 'name icon').populate('clinic', 'name image');
    res.json({ success: true, data: doctor });
  } catch(err) { next(err); }
});

router.put('/my-profile', protect, authorize('doctor'), async (req, res, next) => {
  try {
    const doctor = await Doctor.findOneAndUpdate(
      { user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    res.json({ success: true, data: doctor });
  } catch(err) { next(err); }
});

router.get('/dashboard', protect, authorize('doctor'), async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor profile not found' });
    
    const today = new Date(); today.setHours(0,0,0,0);
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
    
    const [todayCount, pendingCount, completedCount, totalCount] = await Promise.all([
      Appointment.countDocuments({ doctor: doctor._id, date: { $gte: today, $lt: tomorrow } }),
      Appointment.countDocuments({ doctor: doctor._id, status: 'pending' }),
      Appointment.countDocuments({ doctor: doctor._id, status: 'completed' }),
      Appointment.countDocuments({ doctor: doctor._id }),
    ]);
    
    const todaySchedule = await Appointment.find({
      doctor: doctor._id,
      date: { $gte: today, $lt: tomorrow },
      status: { $in: ['pending', 'confirmed'] }
    }).populate('patient', 'firstName lastName avatar phone').sort({ 'timeSlot.startTime': 1 });
    
    res.json({ success: true, data: { todayCount, pendingCount, completedCount, totalCount, todaySchedule, doctor } });
  } catch(err) { next(err); }
});

module.exports = router;
