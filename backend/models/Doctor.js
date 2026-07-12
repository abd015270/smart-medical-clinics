const mongoose = require('mongoose');

const WorkingHoursSchema = new mongoose.Schema({
  day: {
    type: String,
    enum: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    required: true,
  },
  isWorking: { type: Boolean, default: true },
  startTime: { type: String, default: '09:00' },
  endTime: { type: String, default: '17:00' },
  breakStart: { type: String },
  breakEnd: { type: String },
});

const DoctorSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  specialty: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true,
  },
  clinic: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Clinic',
  },
  bio: {
    type: String,
    maxlength: [1000, 'Bio cannot exceed 1000 characters'],
  },
  experience: {
    type: Number,
    min: 0,
    default: 0,
  },
  qualifications: [{
    degree: String,
    institution: String,
    year: Number,
  }],
  workingHours: [WorkingHoursSchema],
  appointmentDuration: {
    type: Number,
    default: 30, // minutes
    min: 10,
    max: 120,
  },
  consultationFee: {
    type: Number,
    default: 0,
    min: 0,
  },
  languages: [{ type: String }],
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5,
  },
  reviewCount: {
    type: Number,
    default: 0,
  },
  isAvailable: {
    type: Boolean,
    default: true,
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  totalAppointments: {
    type: Number,
    default: 0,
  },
  completedAppointments: {
    type: Number,
    default: 0,
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Index for search
DoctorSchema.index({ specialty: 1, clinic: 1 });
DoctorSchema.index({ rating: -1 });

module.exports = mongoose.model('Doctor', DoctorSchema);
