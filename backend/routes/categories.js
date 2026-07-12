const express = require('express');
const router = express.Router();
const Category = require('../models/Category');
const { protect, authorize } = require('../middleware/auth');

router.get('/', async (req, res) => {
  const cats = await Category.find({ isActive: true }).sort('name');
  res.json({ success: true, data: cats });
});
router.post('/', protect, authorize('admin'), async (req, res, next) => {
  try {
    const cat = await Category.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, data: cat });
  } catch(err) { next(err); }
});
router.put('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const cat = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: cat });
  } catch(err) { next(err); }
});
router.delete('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    await Category.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ success: true, message: 'Category deactivated' });
  } catch(err) { next(err); }
});

module.exports = router;
