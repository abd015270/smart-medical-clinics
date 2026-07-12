const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
  },
  clinic: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Clinic',
  },
  appointment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment',
    unique: true,
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: 1,
    max: 5,
  },
  comment: {
    type: String,
    maxlength: [1000, 'Review cannot exceed 1000 characters'],
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  isVisible: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

ReviewSchema.index({ doctor: 1, patient: 1 });
ReviewSchema.index({ clinic: 1 });

// Update doctor/clinic rating after review save
ReviewSchema.post('save', async function () {
  if (this.doctor) {
    const Doctor = mongoose.model('Doctor');
    const stats = await ReviewSchema.statics.calcAverageRating(this.doctor, 'Doctor');
    await Doctor.findByIdAndUpdate(this.doctor, {
      rating: stats.avgRating,
      reviewCount: stats.count,
    });
  }
  if (this.clinic) {
    const Clinic = mongoose.model('Clinic');
    const stats = await ReviewSchema.statics.calcAverageRating(this.clinic, 'Clinic');
    await Clinic.findByIdAndUpdate(this.clinic, {
      rating: stats.avgRating,
      reviewCount: stats.count,
    });
  }
});

ReviewSchema.statics.calcAverageRating = async function (id, modelName) {
  const result = await this.aggregate([
    { $match: { [modelName === 'Doctor' ? 'doctor' : 'clinic']: id, isVisible: true } },
    { $group: { _id: null, avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  return result.length > 0
    ? { avgRating: Math.round(result[0].avgRating * 10) / 10, count: result[0].count }
    : { avgRating: 0, count: 0 };
};

module.exports = mongoose.model('Review', ReviewSchema);
