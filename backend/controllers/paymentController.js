const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Payment = require('../models/Payment');
const Appointment = require('../models/Appointment');
const Notification = require('../models/Notification');

// @desc    Create payment intent
// @route   POST /api/payments/create-intent
// @access  Private (patient)
exports.createPaymentIntent = async (req, res, next) => {
  try {
    const { appointmentId } = req.body;

    const appointment = await Appointment.findById(appointmentId)
      .populate('clinic', 'name')
      .populate({ path: 'doctor', populate: { path: 'user', select: 'firstName lastName' } });

    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    if (appointment.patient.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    if (appointment.isPaid) {
      return res.status(400).json({ success: false, message: 'Appointment already paid' });
    }

    const amount = Math.round(appointment.paymentAmount * 100); // cents

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount || 5000,
      currency: 'usd',
      metadata: {
        appointmentId: appointmentId,
        patientId: req.user._id.toString(),
        appointmentNumber: appointment.appointmentNumber,
      },
    });

    res.json({
      success: true,
      clientSecret: paymentIntent.client_secret,
      amount: amount / 100,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Confirm payment
// @route   POST /api/payments/confirm
// @access  Private (patient)
exports.confirmPayment = async (req, res, next) => {
  try {
    const { paymentIntentId, appointmentId } = req.body;

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({ success: false, message: 'Payment has not succeeded' });
    }

    const appointment = await Appointment.findById(appointmentId).populate('clinic', 'name _id');
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

    const payment = await Payment.create({
      patient: req.user._id,
      appointment: appointmentId,
      clinic: appointment.clinic._id,
      amount: paymentIntent.amount / 100,
      status: 'succeeded',
      method: 'credit_card',
      stripePaymentIntentId: paymentIntentId,
      description: `Payment for appointment ${appointment.appointmentNumber}`,
    });

    await Appointment.findByIdAndUpdate(appointmentId, {
      isPaid: true,
      payment: payment._id,
    });

    await Notification.create({
      recipient: req.user._id,
      title: 'Payment Successful',
      message: `Payment of $${payment.amount} for appointment ${appointment.appointmentNumber} confirmed.`,
      type: 'payment_success',
      data: { paymentId: payment._id, appointmentId },
    });

    res.json({ success: true, data: payment, message: 'Payment confirmed successfully' });
  } catch (err) {
    next(err);
  }
};

// @desc    Get patient payment history
// @route   GET /api/payments/my
// @access  Private (patient)
exports.getMyPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find({ patient: req.user._id })
      .populate('appointment', 'appointmentNumber date timeSlot')
      .populate('clinic', 'name')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: payments });
  } catch (err) {
    next(err);
  }
};

// @desc    Get payment invoice
// @route   GET /api/payments/:id/invoice
// @access  Private
exports.getInvoice = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate('patient', 'firstName lastName email nationalId')
      .populate('appointment', 'appointmentNumber date timeSlot')
      .populate('clinic', 'name address phone');

    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });

    if (payment.patient._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.json({ success: true, data: payment });
  } catch (err) {
    next(err);
  }
};
