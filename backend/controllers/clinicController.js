const Clinic = require('../models/Clinic');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');

// @desc    Get all clinics
// @route   GET /api/clinics
// @access  Public
exports.getClinics = async (req, res, next) => {
  try {
    const {
      search,
      category,
      city,
      lat,
      lng,
      maxDistance = 50000,
      page = 1,
      limit = 12,
      sort = '-createdAt',
    } = req.query;

    let query = { isActive: true };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { 'location.city': { $regex: search, $options: 'i' } },
      ];
    }

    if (category) query.categories = category;
    if (city) query['location.city'] = { $regex: city, $options: 'i' };

    // Geo query
    if (lat && lng) {
      query['location.coordinates'] = {
        $near: {
          $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: parseInt(maxDistance),
        },
      };
    }

    const total = await Clinic.countDocuments(query);
    const clinics = await Clinic.find(query)
      .populate('categories', 'name icon color')
      .populate({ path: 'doctors', populate: { path: 'user', select: 'firstName lastName avatar' } })
      .sort(lat && lng ? {} : sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    res.json({
      success: true,
      data: clinics,
      pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single clinic
// @route   GET /api/clinics/:id
// @access  Public
exports.getClinic = async (req, res, next) => {
  try {
    const clinic = await Clinic.findById(req.params.id)
      .populate('categories', 'name icon color description')
      .populate({
        path: 'doctors',
        populate: [
          { path: 'user', select: 'firstName lastName avatar' },
          { path: 'specialty', select: 'name icon color' },
        ],
      })
      .populate('manager', 'firstName lastName email phone');

    if (!clinic) return res.status(404).json({ success: false, message: 'Clinic not found' });

    res.json({ success: true, data: clinic });
  } catch (err) {
    next(err);
  }
};

// @desc    Create clinic
// @route   POST /api/clinics
// @access  Private (admin, clinic_manager)
exports.createClinic = async (req, res, next) => {
  try {
    const clinic = await Clinic.create({
      ...req.body,
      manager: req.user._id,
    });

    res.status(201).json({ success: true, data: clinic });
  } catch (err) {
    next(err);
  }
};

// @desc    Update clinic
// @route   PUT /api/clinics/:id
// @access  Private (admin, clinic_manager)
exports.updateClinic = async (req, res, next) => {
  try {
    let clinic = await Clinic.findById(req.params.id);
    if (!clinic) return res.status(404).json({ success: false, message: 'Clinic not found' });

    if (req.user.role !== 'admin' && clinic.manager.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this clinic' });
    }

    clinic = await Clinic.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ success: true, data: clinic });
  } catch (err) {
    next(err);
  }
};

// @desc    Get clinic dashboard stats
// @route   GET /api/clinics/:id/stats
// @access  Private (clinic_manager, admin)
exports.getClinicStats = async (req, res, next) => {
  try {
    const clinicId = req.params.id;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [
      todayAppointments,
      pendingAppointments,
      totalAppointments,
      completedAppointments,
      emergencyCount,
    ] = await Promise.all([
      Appointment.countDocuments({ clinic: clinicId, date: { $gte: today, $lt: tomorrow } }),
      Appointment.countDocuments({ clinic: clinicId, status: 'pending' }),
      Appointment.countDocuments({ clinic: clinicId }),
      Appointment.countDocuments({ clinic: clinicId, status: 'completed' }),
      require('../models/EmergencyRequest').countDocuments({ clinic: clinicId }),
    ]);

    const revenueResult = await require('../models/Payment').aggregate([
      { $match: { clinic: require('mongoose').Types.ObjectId(clinicId), status: 'succeeded' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

    res.json({
      success: true,
      data: {
        todayAppointments,
        pendingAppointments,
        totalAppointments,
        completedAppointments,
        emergencyCount,
        totalRevenue,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete clinic
// @route   DELETE /api/clinics/:id
// @access  Private (admin)
exports.deleteClinic = async (req, res, next) => {
  try {
    const clinic = await Clinic.findById(req.params.id);
    if (!clinic) return res.status(404).json({ success: false, message: 'Clinic not found' });

    await clinic.deleteOne();
    res.json({ success: true, message: 'Clinic deleted successfully' });
  } catch (err) {
    next(err);
  }
};
