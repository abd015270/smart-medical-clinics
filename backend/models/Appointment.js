const mongoose = require('mongoose');

const generateAppointmentNumber = () => {
  const num = Math.floor(10000 + Math.random() * 90000);
  return `AP-${num}`;
};

const AppointmentSchema = new mongoose.Schema({
  appointmentNumber: {
    type: String,
    unique: true,
    default: generateAppointmentNumber,
  },
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true,
  },
  clinic: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Clinic',
    required: true,
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
  },
  date: {
    type: Date,
    required: [true, 'Appointment date is required'],
  },
  timeSlot: {
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'completed', 'cancelled', 'rejected', 'no_show'],
    default: 'pending',
  },
  type: {
    type: String,
    enum: ['regular', 'follow_up', 'emergency'],
    default: 'regular',
  },
  symptoms: { type: String },
  notes: { type: String },
  medicalNotes: { type: String }, // Added by doctor
  diagnosis: { type: String },
  prescription: { type: String },
  cancellationReason: { type: String },
  rejectionReason: { type: String },
  payment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Payment',
  },
  isPaid: { type: Boolean, default: false },
  paymentAmount: { type: Number, default: 0 },
  reminderSent: { type: Boolean, default: false },
  confirmedAt: { type: Date },
  completedAt: { type: Date },
  cancelledAt: { type: Date },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

AppointmentSchema.index({ patient: 1, date: -1 });
AppointmentSchema.index({ doctor: 1, date: 1 });
AppointmentSchema.index({ clinic: 1, date: 1 });
AppointmentSchema.index({ status: 1 });

module.exports = mongoose.model('Appointment', AppointmentSchema);
