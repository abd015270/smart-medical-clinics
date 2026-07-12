const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Clinic = require('../models/Clinic');
const Notification = require('../models/Notification');
const sendEmail = require('../utils/sendEmail');

// Helper: Generate available time slots
const generateTimeSlots = (startTime, endTime, duration, bookedSlots = []) => {
  const slots = [];
  const [startHour, startMin] = startTime.split(':').map(Number);
  const [endHour, endMin] = endTime.split(':').map(Number);
  const startMinutes = startHour * 60 + startMin;
  const endMinutes = endHour * 60 + endMin;

  for (let min = startMinutes; min + duration <= endMinutes; min += duration) {
    const h = Math.floor(min / 60);
    const m = min % 60;
    const endM = min + duration;
    const eh = Math.floor(endM / 60);
    const em = endM % 60;
    const slotStart = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    const slotEnd = `${String(eh).padStart(2, '0')}:${String(em).padStart(2, '0')}`;
    const isBooked = bookedSlots.some((b) => b.timeSlot.startTime === slotStart);
    slots.push({ startTime: slotStart, endTime: slotEnd, isAvailable: !isBooked });
  }
  return slots;
};

// @desc    Get available slots for a doctor on a date
// @route   GET /api/appointments/slots/:doctorId
// @access  Private
exports.getAvailableSlots = async (req, res, next) => {
  try {
    const { doctorId } = req.params;
    const { date } = req.query;

    if (!date) return res.status(400).json({ success: false, message: 'Date is required' });

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    const requestedDate = new Date(date);
    const dayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][requestedDate.getDay()];

    const workingDay = doctor.workingHours.find((wh) => wh.day === dayName && wh.isWorking);
    if (!workingDay) {
      return res.json({ success: true, data: [], message: 'Doctor is not available on this day' });
    }

    const startOfDay = new Date(requestedDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(requestedDate);
    endOfDay.setHours(23, 59, 59, 999);

    const bookedAppointments = await Appointment.find({
      doctor: doctorId,
      date: { $gte: startOfDay, $lte: endOfDay },
      status: { $in: ['pending', 'confirmed'] },
    }).select('timeSlot');

    const slots = generateTimeSlots(
      workingDay.startTime,
      workingDay.endTime,
      doctor.appointmentDuration,
      bookedAppointments
    );

    res.json({ success: true, data: slots });
  } catch (err) {
    next(err);
  }
};

// @desc    Book appointment
// @route   POST /api/appointments
// @access  Private (patient)
exports.bookAppointment = async (req, res, next) => {
  try {
    const { doctorId, clinicId, date, timeSlot, symptoms, type } = req.body;

    // Check slot still available
    const requestedDate = new Date(date);
    const startOfDay = new Date(requestedDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(requestedDate);
    endOfDay.setHours(23, 59, 59, 999);

    const conflict = await Appointment.findOne({
      doctor: doctorId,
      date: { $gte: startOfDay, $lte: endOfDay },
      'timeSlot.startTime': timeSlot.startTime,
      status: { $in: ['pending', 'confirmed'] },
    });

    if (conflict) {
      return res.status(400).json({ success: false, message: 'This time slot is already booked' });
    }

    const doctor = await Doctor.findById(doctorId).populate('user', 'firstName lastName');
    const clinic = await Clinic.findById(clinicId);

    const appointment = await Appointment.create({
      patient: req.user._id,
      doctor: doctorId,
      clinic: clinicId,
      date: requestedDate,
      timeSlot,
      symptoms,
      type: type || 'regular',
      paymentAmount: doctor.consultationFee,
    });

    // Create notification for doctor
    await Notification.create({
      recipient: doctor.user._id,
      title: 'New Appointment Request',
      message: `New appointment booked by ${req.user.firstName} ${req.user.lastName} on ${requestedDate.toDateString()} at ${timeSlot.startTime}`,
      type: 'new_appointment',
      data: { appointmentId: appointment._id },
    });

    // Emit socket notification
    const io = req.app.get('io');
    if (io) {
      io.to(`user_${doctor.user._id}`).emit('notification', {
        type: 'new_appointment',
        message: `New appointment from ${req.user.firstName} ${req.user.lastName}`,
      });
    }

    // Send confirmation email
    try {
      await sendEmail({
        email: req.user.email,
        subject: `Appointment Confirmed - ${appointment.appointmentNumber}`,
        template: 'appointmentConfirmation',
        data: {
          name: req.user.firstName,
          appointmentNumber: appointment.appointmentNumber,
          doctorName: `Dr. ${doctor.user.firstName} ${doctor.user.lastName}`,
          clinicName: clinic.name,
          date: requestedDate.toDateString(),
          time: timeSlot.startTime,
        },
      });
    } catch (e) {
      console.error('Email error:', e.message);
    }

    const populated = await Appointment.findById(appointment._id)
      .populate('doctor', 'user specialty').populate('clinic', 'name image location');

    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

// @desc    Get patient appointments
// @route   GET /api/appointments/my
// @access  Private (patient)
exports.getMyAppointments = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = { patient: req.user._id };
    if (status) query.status = status;

    const total = await Appointment.countDocuments(query);
    const appointments = await Appointment.find(query)
      .populate({ path: 'doctor', populate: { path: 'user', select: 'firstName lastName avatar' } })
      .populate('clinic', 'name image location')
      .populate('category', 'name icon')
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    res.json({
      success: true,
      data: appointments,
      pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get doctor appointments
// @route   GET /api/appointments/doctor
// @access  Private (doctor)
exports.getDoctorAppointments = async (req, res, next) => {
  try {
    const { status, date, page = 1, limit = 20 } = req.query;
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor profile not found' });

    const query = { doctor: doctor._id };
    if (status) query.status = status;
    if (date) {
      const d = new Date(date);
      const start = new Date(d); start.setHours(0, 0, 0, 0);
      const end = new Date(d); end.setHours(23, 59, 59, 999);
      query.date = { $gte: start, $lte: end };
    }

    const total = await Appointment.countDocuments(query);
    const appointments = await Appointment.find(query)
      .populate('patient', 'firstName lastName email phone avatar dateOfBirth')
      .populate('clinic', 'name')
      .sort({ date: 1, 'timeSlot.startTime': 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    res.json({
      success: true,
      data: appointments,
      pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update appointment status (doctor/admin)
// @route   PUT /api/appointments/:id/status
// @access  Private (doctor, admin)
exports.updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status, reason, medicalNotes, diagnosis, prescription } = req.body;
    const appointment = await Appointment.findById(req.params.id)
      .populate('patient', 'firstName lastName email')
      .populate({ path: 'doctor', populate: { path: 'user', select: 'firstName lastName' } });

    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

    const updates = { status };
    if (reason) updates[status === 'rejected' ? 'rejectionReason' : 'cancellationReason'] = reason;
    if (medicalNotes) updates.medicalNotes = medicalNotes;
    if (diagnosis) updates.diagnosis = diagnosis;
    if (prescription) updates.prescription = prescription;
    if (status === 'confirmed') updates.confirmedAt = new Date();
    if (status === 'completed') updates.completedAt = new Date();
    if (status === 'cancelled') updates.cancelledAt = new Date();

    const updated = await Appointment.findByIdAndUpdate(req.params.id, updates, { new: true });

    // Notify patient
    const notifTypeMap = {
      confirmed: 'appointment_confirmed',
      cancelled: 'appointment_cancelled',
      rejected: 'appointment_rejected',
      completed: 'appointment_completed',
    };

    if (notifTypeMap[status]) {
      await Notification.create({
        recipient: appointment.patient._id,
        title: `Appointment ${status.charAt(0).toUpperCase() + status.slice(1)}`,
        message: `Your appointment ${appointment.appointmentNumber} has been ${status}`,
        type: notifTypeMap[status],
        data: { appointmentId: appointment._id },
      });

      const io = req.app.get('io');
      if (io) {
        io.to(`user_${appointment.patient._id}`).emit('notification', {
          type: notifTypeMap[status],
          message: `Your appointment ${appointment.appointmentNumber} has been ${status}`,
        });
      }
    }

    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};

// @desc    Cancel appointment (patient)
// @route   PUT /api/appointments/:id/cancel
// @access  Private (patient)
exports.cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      patient: req.user._id,
    });

    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

    if (!['pending', 'confirmed'].includes(appointment.status)) {
      return res.status(400).json({ success: false, message: 'Cannot cancel this appointment' });
    }

    appointment.status = 'cancelled';
    appointment.cancellationReason = req.body.reason || 'Cancelled by patient';
    appointment.cancelledAt = new Date();
    await appointment.save();

    res.json({ success: true, data: appointment, message: 'Appointment cancelled successfully' });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single appointment
// @route   GET /api/appointments/:id
// @access  Private
exports.getAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patient', 'firstName lastName email phone avatar dateOfBirth nationalId')
      .populate({ path: 'doctor', populate: { path: 'user', select: 'firstName lastName avatar' } })
      .populate('clinic', 'name image location phone')
      .populate('category', 'name icon color')
      .populate('payment');

    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

    res.json({ success: true, data: appointment });
  } catch (err) {
    next(err);
  }
};
