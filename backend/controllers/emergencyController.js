const EmergencyRequest = require('../models/EmergencyRequest');
const Clinic = require('../models/Clinic');
const Notification = require('../models/Notification');
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');

// @desc    Create emergency request
// @route   POST /api/emergency
// @access  Private (patient)
exports.createEmergency = async (req, res, next) => {
  try {
    const { clinicId, description, symptoms, severity, patientLocation } = req.body;

    const clinic = await Clinic.findById(clinicId).populate('manager', 'email firstName');
    if (!clinic) return res.status(404).json({ success: false, message: 'Clinic not found' });
    if (!clinic.emergencyAvailable) {
      return res.status(400).json({ success: false, message: 'This clinic does not support emergency requests' });
    }

    const emergency = await EmergencyRequest.create({
      patient: req.user._id,
      clinic: clinicId,
      description,
      symptoms: symptoms || [],
      severity: severity || 'high',
      patientLocation: patientLocation || {},
    });

    // Notify clinic manager
    await Notification.create({
      recipient: clinic.manager._id,
      title: '🚨 Emergency Request Received',
      message: `Emergency request ${emergency.emergencyNumber} received from ${req.user.firstName} ${req.user.lastName}. Severity: ${emergency.severity.toUpperCase()}`,
      type: 'emergency_received',
      data: { emergencyId: emergency._id },
    });

    // Emit real-time socket
    const io = req.app.get('io');
    if (io) {
      io.to(`clinic_${clinicId}`).emit('emergency', {
        emergencyNumber: emergency.emergencyNumber,
        patientName: `${req.user.firstName} ${req.user.lastName}`,
        severity: emergency.severity,
        description,
      });
      io.to(`user_${clinic.manager._id}`).emit('notification', {
        type: 'emergency_received',
        message: `Emergency from ${req.user.firstName} ${req.user.lastName}`,
        emergencyNumber: emergency.emergencyNumber,
      });
    }

    // Send email to clinic manager
    try {
      await sendEmail({
        email: clinic.manager.email,
        subject: `🚨 Emergency Request - ${emergency.emergencyNumber}`,
        template: 'emergencyAlert',
        data: {
          clinicName: clinic.name,
          emergencyNumber: emergency.emergencyNumber,
          patientName: `${req.user.firstName} ${req.user.lastName}`,
          patientPhone: req.user.phone,
          description,
          severity: emergency.severity,
        },
      });
    } catch (e) {
      console.error('Email error:', e.message);
    }

    res.status(201).json({
      success: true,
      data: emergency,
      message: 'Emergency request sent. The clinic has been notified.',
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get patient emergency history
// @route   GET /api/emergency/my
// @access  Private (patient)
exports.getMyEmergencies = async (req, res, next) => {
  try {
    const emergencies = await EmergencyRequest.find({ patient: req.user._id })
      .populate('clinic', 'name image location phone')
      .populate('assignedDoctor', 'user specialty')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: emergencies });
  } catch (err) {
    next(err);
  }
};

// @desc    Get clinic emergency requests
// @route   GET /api/emergency/clinic/:clinicId
// @access  Private (clinic_manager, admin)
exports.getClinicEmergencies = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = { clinic: req.params.clinicId };
    if (status) query.status = status;

    const total = await EmergencyRequest.countDocuments(query);
    const emergencies = await EmergencyRequest.find(query)
      .populate('patient', 'firstName lastName email phone avatar')
      .populate('assignedDoctor')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    res.json({
      success: true,
      data: emergencies,
      pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update emergency status
// @route   PUT /api/emergency/:id/status
// @access  Private (clinic_manager, admin)
exports.updateEmergencyStatus = async (req, res, next) => {
  try {
    const { status, notes, assignedDoctorId } = req.body;
    const emergency = await EmergencyRequest.findById(req.params.id)
      .populate('patient', 'firstName lastName');

    if (!emergency) return res.status(404).json({ success: false, message: 'Emergency not found' });

    const updates = { status, notes };
    if (assignedDoctorId) updates.assignedDoctor = assignedDoctorId;
    if (status === 'acknowledged') updates.responseTime = new Date();
    if (status === 'resolved') updates.resolvedAt = new Date();

    const updated = await EmergencyRequest.findByIdAndUpdate(req.params.id, updates, { new: true });

    // Notify patient
    await Notification.create({
      recipient: emergency.patient._id,
      title: 'Emergency Update',
      message: `Your emergency request ${emergency.emergencyNumber} has been ${status}`,
      type: 'emergency_acknowledged',
      data: { emergencyId: emergency._id },
    });

    const io = req.app.get('io');
    if (io) {
      io.to(`user_${emergency.patient._id}`).emit('emergency_update', {
        status,
        emergencyNumber: emergency.emergencyNumber,
      });
    }

    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};
