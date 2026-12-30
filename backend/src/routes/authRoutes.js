const express = require('express');
const { body } = require('express-validator');
const { protect } = require('../middleware/auth');
const authController = require('../controllers/authController');

const router = express.Router();

const loginValidators = [
  body('email').isEmail().withMessage('Valid email address is required.'),
  body('password').notEmpty().withMessage('Password is required.')
];

const baseRegisterValidators = [
  body('name').trim().isLength({ min: 2 }).withMessage('Full name must be at least 2 characters.'),
  body('email').isEmail().withMessage('Valid email address is required.'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
  body('phone').trim().matches(/^[0-9]{10}$/).withMessage('Phone number must be exactly 10 digits.'),
  body('city').trim().notEmpty().withMessage('City is required.')
];

// Separate role-strict login routes
router.post('/login/seeker', loginValidators, authController.loginSeeker);
router.post('/login/worker', loginValidators, authController.loginWorker);
router.post('/login/admin', loginValidators, authController.loginAdmin);
router.post('/login', loginValidators, authController.loginGeneric);

// Separate registration (Admin has no public registration)
router.post('/register/seeker', baseRegisterValidators, authController.registerSeeker);
router.post(
  '/register/worker',
  [
    ...baseRegisterValidators,
    body('service').trim().notEmpty().withMessage('Service skill is required.'),
    body('hourlyRate').isFloat({ min: 1 }).withMessage('Hourly rate must be greater than 0.')
  ],
  authController.registerWorker
);
router.post('/register/admin', authController.blockAdminRegister);

router.get('/me', protect, authController.getMe);

module.exports = router;
