const express = require('express');
const { protect, requireRole } = require('../middleware/auth');
const workerController = require('../controllers/workerController');

const router = express.Router();

// Seekers (and Admins) can browse workers; Workers manage their own profile
router.get('/', protect, requireRole('seeker', 'admin'), workerController.listWorkers);
router.get('/:workerId/reviews', protect, workerController.getWorkerReviews);
router.patch('/me/profile', protect, requireRole('worker'), workerController.updateMyProfile);

module.exports = router;
