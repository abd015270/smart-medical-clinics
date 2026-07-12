const mongoose = require('mongoose');

const generateEmergencyNumber = () => {
  const num = Math.floor(10000 + Math.random() * 90000);
  return `ER-${num}`;
};

const EmergencyRequestSchema = new mongoose.Schema({
  emergencyNumber: {
    type: String,
    unique: true,
    default: generateEmergencyNumber,
  },
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  clinic: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Clinic',
    required: true,
  },
  description: {
    type: String,
    required: [true, 'Emergency description is required'],
  },
  symptoms: [{ type: String }],
  status: {
    type: String,
    enum: ['pending', 'acknowledged', 'in_progress', 'resolved', 'cancelled'],
    default: 'pending',
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'high',
  },
  patientLocation: {
    address: String,
    coordinates: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: [Number],
    },
  },
  assignedDoctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
  },
  responseTime: { type: Date },
  resolvedAt: { type: Date },
  notes: { type: String },
  notificationsSent: { type: Boolean, default: false },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

EmergencyRequestSchema.index({ clinic: 1, createdAt: -1 });
EmergencyRequestSchema.index({ patient: 1, createdAt: -1 });
EmergencyRequestSchema.index({ status: 1 });

module.exports = mongoose.model('EmergencyRequest', EmergencyRequestSchema);
