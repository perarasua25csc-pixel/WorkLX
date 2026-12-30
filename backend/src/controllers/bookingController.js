const { validationResult } = require('express-validator');
const Booking = require('../models/Booking');
const User = require('../models/User');
const Notification = require('../models/Notification');

const ALLOWED_TRANSITIONS = {
  Pending: ['Accepted', 'Rejected'],
  Accepted: ['In Progress'],
  'In Progress': ['Completed'],
  Completed: [],
  Rejected: []
};

function getIO(req) {
  return req.app.get('io');
}

function generateBookingCode() {
  const num = Math.floor(1000 + Math.random() * 9000);
  const tail = String(Date.now()).slice(-2);
  return `BK-${num}${tail}`;
}

async function populateBooking(id) {
  return Booking.findById(id)
    .populate('seekerId', 'name email phone city')
    .populate('workerId', 'name email phone city service hourlyRate rating reviewsCount availability');
}

// POST /api/bookings (Seeker only)
async function createBooking(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
    }

    const {
      workerId,
      seekerName,
      seekerPhone,
      address,
      city,
      date,
      time,
      hours,
      jobDescription,
      paymentMethod
    } = req.body;

    const worker = await User.findOne({ _id: workerId, role: 'worker' });
    if (!worker) {
      return res.status(404).json({ message: 'Selected worker not found.' });
    }

    const numericHours = Number(hours);
    const estimatedAmount = Math.round(worker.hourlyRate * numericHours);
    const method = paymentMethod === 'Cash' ? 'Cash' : 'UPI';

    const booking = await Booking.create({
      bookingCode: generateBookingCode(),
      seekerId: req.user._id,
      workerId: worker._id,
      seekerName: seekerName.trim(),
      seekerPhone: seekerPhone.trim(),
      seekerEmail: req.user.email,
      address: address.trim(),
      city: city.trim(),
      date: date.trim(),
      time: time.trim(),
      hours: numericHours,
      jobDescription: jobDescription.trim(),
      service: worker.service || 'General Service',
      status: 'Pending',
      payment: {
        method,
        estimatedAmount,
        amount: estimatedAmount,
        status: 'Pending',
        paidDate: null
      }
    });

    const populated = await populateBooking(booking._id);

    // Save notification strictly for the booked worker in MongoDB (offline support)
    const notification = await Notification.create({
      recipientId: worker._id,
      bookingId: booking._id,
      type: 'booking_new',
      title: `New ${booking.service} Booking Request`,
      message: `${booking.seekerName} requested ${booking.service} on ${booking.date} at ${booking.time}`,
      meta: {
        bookingCode: booking.bookingCode,
        seekerName: booking.seekerName,
        workerName: worker.name,
        service: booking.service,
        address: `${booking.address}, ${booking.city}`,
        date: booking.date,
        time: booking.time,
        status: 'Pending'
      },
      read: false
    });

    const io = getIO(req);
    if (io) {
      // ONLY the booked worker receives this notification event
      io.to(`user:${worker._id.toString()}`).emit('booking:new', {
        booking: populated,
        notification
      });
      // Notify admins in real time
      io.to('role:admin').emit('admin:booking:created', { booking: populated });
    }

    return res.status(201).json({ booking: populated, notification });
  } catch (err) {
    next(err);
  }
}

// GET /api/bookings/seeker/me (Seeker only)
async function getSeekerBookings(req, res, next) {
  try {
    const bookings = await Booking.find({ seekerId: req.user._id })
      .populate('workerId', 'name email phone city service hourlyRate rating reviewsCount availability')
      .sort({ createdAt: -1 });
    return res.json({ bookings });
  } catch (err) {
    next(err);
  }
}

// GET /api/bookings/worker/me (Worker only)
async function getWorkerBookings(req, res, next) {
  try {
    const filter = { workerId: req.user._id };
    if (req.query.status && req.query.status !== 'All') {
      filter.status = req.query.status;
    }
    const bookings = await Booking.find(filter)
      .populate('seekerId', 'name email phone city')
      .sort({ createdAt: -1 });
    return res.json({ bookings });
  } catch (err) {
    next(err);
  }
}

// GET /api/bookings/admin/all (Admin only)
async function getAdminBookings(req, res, next) {
  try {
    const { search, status, paymentStatus } = req.query;
    const allBookings = await Booking.find({})
      .populate('seekerId', 'name email phone city')
      .populate('workerId', 'name email phone city service hourlyRate rating')
      .sort({ createdAt: -1 });

    // Compute overall KPI summary across all bookings
    const summary = allBookings.reduce(
      (acc, b) => {
        acc.totalBookings += 1;
        if (b.status === 'Pending') acc.pendingCount += 1;
        if (b.status === 'Accepted' || b.status === 'In Progress') acc.activeCount += 1;
        if (b.status === 'Completed') acc.completedCount += 1;
        if (b.status === 'Rejected') acc.rejectedCount += 1;
        if (b.payment && b.payment.status === 'Paid') {
          acc.totalPaidAmount += Number(b.payment.amount || 0);
        }
        return acc;
      },
      {
        totalBookings: 0,
        pendingCount: 0,
        activeCount: 0,
        completedCount: 0,
        rejectedCount: 0,
        totalPaidAmount: 0
      }
    );

    const q = (search || '').trim().toLowerCase();
    const bookings = allBookings.filter((b) => {
      const matchStatus = !status || status === 'All' || b.status === status;
      const matchPayment = !paymentStatus || paymentStatus === 'All' || b.payment?.status === paymentStatus;
      if (!matchStatus || !matchPayment) return false;
      if (!q) return true;

      const haystack = [
        b.bookingCode,
        b.seekerName,
        b.seekerEmail,
        b.seekerPhone,
        b.seekerId?.name,
        b.seekerId?.email,
        b.workerId?.name,
        b.workerId?.phone,
        b.workerId?.email,
        b.service,
        b.address,
        b.city
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });

    return res.json({ bookings, summary });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/bookings/:id/status (Worker only — owns booking)
async function updateBookingStatus(req, res, next) {
  try {
    const { status } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }
    if (booking.workerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only update your own bookings.' });
    }

    const allowedNext = ALLOWED_TRANSITIONS[booking.status] || [];
    if (!allowedNext.includes(status)) {
      return res.status(400).json({
        message: `Cannot transition booking from "${booking.status}" to "${status}".`
      });
    }

    booking.status = status;
    if (status === 'In Progress') {
      booking.liveTracking.active = true;
      booking.liveTracking.eta = booking.liveTracking.eta || 'En route';
      booking.liveTracking.updatedAt = new Date();
    } else if (status === 'Completed' || status === 'Rejected') {
      booking.liveTracking.active = false;
      booking.liveTracking.eta = status === 'Completed' ? 'Arrived' : '';
      booking.liveTracking.updatedAt = new Date();
    }
    await booking.save();

    // Mark related worker new-booking notifications as read when responded
    if (status === 'Accepted' || status === 'Rejected') {
      await Notification.updateMany(
        { bookingId: booking._id, recipientId: req.user._id, type: 'booking_new' },
        { $set: { read: true } }
      );
    }

    const populated = await populateBooking(booking._id);

    // Notify seeker on Accept/Reject/Start/Complete
    const notifType =
      status === 'Accepted'
        ? 'booking_accepted'
        : status === 'Rejected'
          ? 'booking_rejected'
          : 'booking_status';

    const notification = await Notification.create({
      recipientId: booking.seekerId,
      bookingId: booking._id,
      type: notifType,
      title: `Booking ${status}`,
      message: `${req.user.name} marked your ${booking.service} booking (${booking.bookingCode}) as ${status}.`,
      meta: {
        bookingCode: booking.bookingCode,
        seekerName: booking.seekerName,
        workerName: req.user.name,
        service: booking.service,
        address: `${booking.address}, ${booking.city}`,
        date: booking.date,
        time: booking.time,
        status
      },
      read: false
    });

    const io = getIO(req);
    if (io) {
      io.to(`user:${booking.seekerId.toString()}`).emit('booking:updated', {
        booking: populated,
        notification
      });
      io.to(`user:${booking.workerId.toString()}`).emit('booking:updated', {
        booking: populated
      });
      io.to('role:admin').emit('admin:booking:updated', { booking: populated });
    }

    return res.json({ booking: populated, notification });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/bookings/:id/payment (Worker only — direct Cash or UPI payment)
async function updateBookingPayment(req, res, next) {
  try {
    const { amount, method, status } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }
    if (booking.workerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only update payment for your own bookings.' });
    }
    if (booking.status === 'Rejected') {
      return res.status(400).json({ message: 'Cannot record payment for a rejected booking.' });
    }

    if (method !== undefined) {
      if (!['Cash', 'UPI'].includes(method)) {
        return res.status(400).json({ message: 'Payment method must be Cash or UPI.' });
      }
      booking.payment.method = method;
    }

    if (amount !== undefined) {
      const numericAmount = Number(amount);
      if (Number.isNaN(numericAmount) || numericAmount <= 0) {
        return res.status(400).json({ message: 'Final payment amount must be a positive number.' });
      }
      booking.payment.amount = numericAmount;
    }

    if (status !== undefined) {
      if (!['Pending', 'Paid'].includes(status)) {
        return res.status(400).json({ message: 'Payment status must be Pending or Paid.' });
      }
      booking.payment.status = status;
      booking.payment.paidDate = status === 'Paid' ? new Date() : null;
    }

    await booking.save();
    const populated = await populateBooking(booking._id);

    let notification = null;
    if (booking.payment.status === 'Paid') {
      notification = await Notification.create({
        recipientId: booking.seekerId,
        bookingId: booking._id,
        type: 'payment_paid',
        title: 'Payment Marked Paid',
        message: `₹${booking.payment.amount} (${booking.payment.method}) recorded as Paid for ${booking.bookingCode}.`,
        meta: {
          bookingCode: booking.bookingCode,
          workerName: req.user.name,
          service: booking.service,
          status: 'Paid'
        },
        read: false
      });
    }

    const io = getIO(req);
    if (io) {
      io.to(`user:${booking.seekerId.toString()}`).emit('booking:updated', {
        booking: populated,
        notification
      });
      io.to(`user:${booking.workerId.toString()}`).emit('booking:updated', {
        booking: populated
      });
      io.to('role:admin').emit('admin:booking:updated', { booking: populated });
    }

    return res.json({ booking: populated, notification });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/bookings/:id/location (Worker only — live tracking update)
async function updateLiveLocation(req, res, next) {
  try {
    const { active, lat, lng, eta } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }
    if (booking.workerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only share location for your own bookings.' });
    }

    booking.liveTracking = {
      active: active !== undefined ? Boolean(active) : booking.liveTracking.active,
      lat: lat !== undefined ? Number(lat) : booking.liveTracking.lat,
      lng: lng !== undefined ? Number(lng) : booking.liveTracking.lng,
      eta: eta !== undefined ? String(eta) : booking.liveTracking.eta,
      updatedAt: new Date()
    };
    await booking.save();

    const populated = await populateBooking(booking._id);
    const io = getIO(req);
    if (io) {
      io.to(`user:${booking.seekerId.toString()}`).emit('booking:location', {
        bookingId: booking._id.toString(),
        liveTracking: booking.liveTracking
      });
      io.to('role:admin').emit('admin:booking:updated', { booking: populated });
    }

    return res.json({ booking: populated });
  } catch (err) {
    next(err);
  }
}

// POST /api/bookings/:id/review (Seeker only — after completion)
async function addBookingReview(req, res, next) {
  try {
    const { rating, comment } = req.body;
    const numericRating = Number(rating);
    if (Number.isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5.' });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }
    if (booking.seekerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only review your own bookings.' });
    }
    if (booking.status !== 'Completed') {
      return res.status(400).json({ message: 'You can submit a review only after the job is completed.' });
    }
    if (booking.review && booking.review.rating) {
      return res.status(400).json({ message: 'This booking has already been reviewed.' });
    }

    booking.review = {
      rating: numericRating,
      comment: String(comment || '').trim(),
      createdAt: new Date()
    };
    await booking.save();

    // Update worker average rating
    const ratedBookings = await Booking.find({
      workerId: booking.workerId,
      'review.rating': { $ne: null }
    }).select('review.rating');

    const count = ratedBookings.length;
    const avg =
      count > 0
        ? Math.round((ratedBookings.reduce((sum, b) => sum + b.review.rating, 0) / count) * 10) / 10
        : 5;

    await User.findByIdAndUpdate(booking.workerId, { rating: avg, reviewsCount: count });

    const populated = await populateBooking(booking._id);
    const io = getIO(req);
    if (io) {
      io.to(`user:${booking.workerId.toString()}`).emit('booking:updated', { booking: populated });
      io.to('role:admin').emit('admin:booking:updated', { booking: populated });
    }

    return res.status(201).json({ booking: populated });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createBooking,
  getSeekerBookings,
  getWorkerBookings,
  getAdminBookings,
  updateBookingStatus,
  updateBookingPayment,
  updateLiveLocation,
  addBookingReview,
  ALLOWED_TRANSITIONS
};
