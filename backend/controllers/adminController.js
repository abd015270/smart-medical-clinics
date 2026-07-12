const User = require('../models/User');
const Clinic = require('../models/Clinic');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const EmergencyRequest = require('../models/EmergencyRequest');
const Payment = require('../models/Payment');
const Category = require('../models/Category');

// @desc    Get admin dashboard stats
// @route   GET /api/admin/stats
// @access  Private (admin)
exports.getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalPatients,
      totalDoctors,
      totalClinics,
      totalAppointments,
      totalEmergencies,
      revenueResult,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'patient' }),
      User.countDocuments({ role: 'doctor' }),
      Clinic.countDocuments(),
      Appointment.countDocuments(),
      EmergencyRequest.countDocuments(),
      Payment.aggregate([
        { $match: { status: 'succeeded' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
    ]);

    // Most requested specialty
    const specialtyStats = await Appointment.aggregate([
      { $lookup: { from: 'doctors', localField: 'doctor', foreignField: '_id', as: 'doc' } },
      { $unwind: '$doc' },
      { $lookup: { from: 'categories', localField: 'doc.specialty', foreignField: '_id', as: 'cat' } },
      { $unwind: '$cat' },
      { $group: { _id: '$cat.name', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);

    // Most active clinic
    const clinicStats = await Appointment.aggregate([
      { $group: { _id: '$clinic', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'clinics', localField: '_id', foreignField: '_id', as: 'clinic' } },
      { $unwind: '$clinic' },
      { $project: { clinicName: '$clinic.name', count: 1 } },
    ]);

    // Monthly appointments (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyAppointments = await Appointment.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Monthly revenue
    const monthlyRevenue = await Payment.aggregate([
      { $match: { status: 'succeeded', createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          total: { $sum: '$amount' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          totalUsers,
          totalPatients,
          totalDoctors,
          totalClinics,
          totalAppointments,
          totalEmergencies,
          totalRevenue: revenueResult.length > 0 ? revenueResult[0].total : 0,
        },
        specialtyStats,
        clinicStats,
        monthlyAppointments,
        monthlyRevenue,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all users (with filters)
// @route   GET /api/admin/users
// @access  Private (admin)
exports.getUsers = async (req, res, next) => {
  try {
    const { role, search, page = 1, limit = 20, isActive } = req.query;
    const query = {};
    if (role) query.role = role;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { nationalId: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    res.json({
      success: true,
      data: users,
      pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Toggle user active status
// @route   PUT /api/admin/users/:id/toggle-status
// @access  Private (admin)
exports.toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.isActive = !user.isActive;
    await user.save();

    res.json({ success: true, data: user, message: `User ${user.isActive ? 'activated' : 'deactivated'}` });
  } catch (err) {
    next(err);
  }
};

// @desc    Create doctor account
// @route   POST /api/admin/doctors
// @access  Private (admin)
exports.createDoctor = async (req, res, next) => {
  try {
    const { firstName, lastName, email, phone, password, specialty, clinicId, bio, experience, consultationFee, appointmentDuration, workingHours } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const user = await User.create({
      firstName,
      lastName,
      email,
      phone,
      password,
      role: 'doctor',
      isEmailVerified: true,
    });

    const doctor = await Doctor.create({
      user: user._id,
      specialty,
      clinic: clinicId,
      bio,
      experience: experience || 0,
      consultationFee: consultationFee || 0,
      appointmentDuration: appointmentDuration || 30,
      workingHours: workingHours || [],
    });

    if (clinicId) {
      await Clinic.findByIdAndUpdate(clinicId, { $push: { doctors: doctor._id } });
    }

    res.status(201).json({ success: true, data: { user, doctor } });
  } catch (err) {
    next(err);
  }
};
