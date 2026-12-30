const express = require('express');
const { body } = require('express-validator');
const { protect, requireRole } = require('../middleware/auth');
const bookingController = require('../controllers/bookingController');

const router = express.Router();

const createBookingValidators = [
  body('workerId').isMongoId().withMessage('A valid worker must be selected.'),
  body('seekerName').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters.'),
  body('seekerPhone').trim().matches(/^[0-9]{10}$/).withMessage('Phone number must be 10 digits.'),
  body('address').trim().isLength({ min: 5 }).withMessage('Please enter a full service address.'),
  body('city').trim().notEmpty().withMessage('City is required.'),
  body('date').trim().notEmpty().withMessage('Date is required.'),
  body('time').trim().notEmpty().withMessage('Time is required.'),
  body('hours').isFloat({ min: 1, max: 24 }).withMessage('Hours must be between 1 and 24.'),
  body('jobDescription').trim().isLength({ min: 8 }).withMessage('Job description must be at least 8 characters.'),
  body('paymentMethod').optional().isIn(['Cash', 'UPI']).withMessage('Payment method must be Cash or UPI.')
];

// Seeker endpoints
router.post('/', protect, requireRole('seeker'), createBookingValidators, bookingController.createBooking);
router.get('/seeker/me', protect, requireRole('seeker'), bookingController.getSeekerBookings);
router.post('/:id/review', protect, requireRole('seeker'), bookingController.addBookingReview);

// Worker endpoints
router.get('/worker/me', protect, requireRole('worker'), bookingController.getWorkerBookings);
router.patch('/:id/status', protect, requireRole('worker'), bookingController.updateBookingStatus);
router.patch('/:id/payment', protect, requireRole('worker'), bookingController.updateBookingPayment);
router.patch('/:id/location', protect, requireRole('worker'), bookingController.updateLiveLocation);

// Admin endpoints
router.get('/admin/all', protect, requireRole('admin'), bookingController.getAdminBookings);

module.exports = router;
