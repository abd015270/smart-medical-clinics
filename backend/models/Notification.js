const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: [
      'appointment_confirmed',
      'appointment_cancelled',
      'appointment_reminder',
      'appointment_rejected',
      'appointment_completed',
      'emergency_received',
      'emergency_acknowledged',
      'payment_success',
      'payment_failed',
      'new_appointment',
      'system',
    ],
    required: true,
  },
  isRead: {
    type: Boolean,
    default: false,
  },
  data: {
    type: mongoose.Schema.Types.Mixed,
  },
  link: { type: String },
  readAt: { type: Date },
}, {
  timestamps: true,
});

NotificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', NotificationSchema);
