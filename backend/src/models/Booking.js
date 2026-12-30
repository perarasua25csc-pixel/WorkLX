const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    bookingCode: { type: String, required: true, unique: true },
    seekerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    workerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    // Snapshot of seeker details provided at booking time
    seekerName: { type: String, required: true, trim: true },
    seekerPhone: { type: String, required: true, trim: true },
    seekerEmail: { type: String, required: true, trim: true, lowercase: true },
    address: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    date: { type: String, required: true, trim: true },
    time: { type: String, required: true, trim: true },
    hours: { type: Number, required: true, min: 1, max: 24 },
    jobDescription: { type: String, required: true, trim: true, maxlength: 1000 },
    service: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'In Progress', 'Completed', 'Rejected'],
      default: 'Pending',
      index: true
    },
    payment: {
      method: {
        type: String,
        enum: ['Cash', 'UPI'],
        default: 'UPI'
      },
      estimatedAmount: { type: Number, required: true, min: 0 },
      amount: { type: Number, required: true, min: 0 },
      status: {
        type: String,
        enum: ['Pending', 'Paid'],
        default: 'Pending',
        index: true
      },
      paidDate: { type: Date, default: null }
    },
    liveTracking: {
      active: { type: Boolean, default: false },
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
      eta: { type: String, default: '' },
      updatedAt: { type: Date, default: null }
    },
    review: {
      rating: { type: Number, min: 1, max: 5, default: null },
      comment: { type: String, trim: true, maxlength: 1000, default: '' },
      createdAt: { type: Date, default: null }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);
