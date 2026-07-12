const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const { protect } = require('../middleware/auth');

router.put('/profile', protect, async (req, res, next) => {
  try {
    const { firstName, lastName, phone, dateOfBirth, avatar } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { firstName, lastName, phone, dateOfBirth, avatar },
      { new: true, runValidators: true }
    );
    res.json({ success: true, data: user });
  } catch(err) { next(err); }
});

router.get('/doctors', async (req, res, next) => {
  try {
    const { specialty, clinicId, search } = req.query;
    const query = {};
    if (specialty) query.specialty = specialty;
    if (clinicId) query.clinic = clinicId;
    const doctors = await Doctor.find(query)
      .populate('user', 'firstName lastName avatar')
      .populate('specialty', 'name icon color')
      .populate('clinic', 'name');
    res.json({ success: true, data: doctors });
  } catch(err) { next(err); }
});

router.get('/doctors/:id', async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id)
      .populate('user', 'firstName lastName avatar email phone')
      .populate('specialty', 'name icon color description')
      .populate('clinic', 'name image location workingHours phone');
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    res.json({ success: true, data: doctor });
  } catch(err) { next(err); }
});

module.exports = router;
