const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  appointment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment',
  },
  clinic: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Clinic',
  },
  amount: {
    type: Number,
    required: [true, 'Payment amount is required'],
    min: 0,
  },
  currency: {
    type: String,
    default: 'usd',
  },
  status: {
    type: String,
    enum: ['pending', 'succeeded', 'failed', 'refunded', 'cancelled'],
    default: 'pending',
  },
  method: {
    type: String,
    enum: ['credit_card', 'debit_card', 'cash'],
    default: 'credit_card',
  },
  stripePaymentIntentId: { type: String },
  stripeChargeId: { type: String },
  receiptUrl: { type: String },
  invoiceNumber: {
    type: String,
    unique: true,
    default: () => `INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
  },
  description: { type: String },
  refundedAt: { type: Date },
  refundAmount: { type: Number, default: 0 },
  metadata: { type: mongoose.Schema.Types.Mixed },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

PaymentSchema.index({ patient: 1, createdAt: -1 });
PaymentSchema.index({ clinic: 1, createdAt: -1 });
PaymentSchema.index({ status: 1 });

module.exports = mongoose.model('Payment', PaymentSchema);
