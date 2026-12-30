const User = require('../models/User');
const Booking = require('../models/Booking');

async function listWorkers(req, res, next) {
  try {
    const { service, city, search } = req.query;
    const filter = { role: 'worker' };

    if (service && service !== 'All') {
      filter.service = new RegExp(`^${service.trim()}$`, 'i');
    }
    if (city && city !== 'All') {
      filter.city = new RegExp(city.trim(), 'i');
    }
    if (search && search.trim()) {
      const rx = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: rx }, { service: rx }, { city: rx }, { bio: rx }];
    }

    const workers = await User.find(filter)
      .select('-password')
      .sort({ availability: 1, rating: -1, createdAt: -1 });

    return res.json({ workers });
  } catch (err) {
    next(err);
  }
}

async function getWorkerReviews(req, res, next) {
  try {
    const bookings = await Booking.find({
      workerId: req.params.workerId,
      'review.rating': { $ne: null }
    })
      .select('bookingCode seekerName service review createdAt')
      .sort({ 'review.createdAt': -1 });

    return res.json({ reviews: bookings });
  } catch (err) {
    next(err);
  }
}

async function updateMyProfile(req, res, next) {
  try {
    const allowed = ['name', 'phone', 'city', 'service', 'hourlyRate', 'experience', 'availability', 'bio'];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        updates[key] = key === 'hourlyRate' ? Number(req.body[key]) : req.body[key];
      }
    }
    const worker = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true
    }).select('-password');

    return res.json({ worker });
  } catch (err) {
    next(err);
  }
}

module.exports = { listWorkers, getWorkerReviews, updateMyProfile };
