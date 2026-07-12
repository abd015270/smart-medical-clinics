const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const { protect, authorize } = require('../middleware/auth');

router.get('/doctor/:doctorId', async (req, res, next) => {
  try {
    const reviews = await Review.find({ doctor: req.params.doctorId, isVisible: true })
      .populate('patient', 'firstName lastName avatar').sort({ createdAt: -1 });
    res.json({ success: true, data: reviews });
  } catch(err) { next(err); }
});
router.post('/', protect, authorize('patient'), async (req, res, next) => {
  try {
    const review = await Review.create({ ...req.body, patient: req.user._id });
    res.status(201).json({ success: true, data: review });
  } catch(err) { next(err); }
});

module.exports = router;
