const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', default: null },
    type: {
      type: String,
      enum: ['booking_new', 'booking_accepted', 'booking_rejected', 'booking_status', 'payment_paid'],
      required: true
    },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    meta: {
      bookingCode: { type: String, default: '' },
      seekerName: { type: String, default: '' },
      workerName: { type: String, default: '' },
      service: { type: String, default: '' },
      address: { type: String, default: '' },
      date: { type: String, default: '' },
      time: { type: String, default: '' },
      status: { type: String, default: '' }
    },
    read: { type: Boolean, default: false, index: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notification', notificationSchema);
