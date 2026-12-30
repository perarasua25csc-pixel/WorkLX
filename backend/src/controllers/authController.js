const { validationResult } = require('express-validator');
const User = require('../models/User');
const { signToken } = require('../middleware/auth');

function handleValidation(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
    return false;
  }
  return true;
}

async function loginByRole(expectedRole, req, res, next) {
  try {
    if (!handleValidation(req, res)) return;
    const { email, password } = req.body;

    const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    if (expectedRole && user.role !== expectedRole) {
      return res.status(403).json({
        message: `Role mismatch. This account is registered as a ${user.role}. Please sign in at /login/${user.role}.`
      });
    }

    const token = signToken(user);
    return res.json({ token, user: user.toSafeJSON() });
  } catch (err) {
    next(err);
  }
}

async function registerSeeker(req, res, next) {
  try {
    if (!handleValidation(req, res)) return;
    const { name, email, password, phone, city } = req.body;

    const existing = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name,
      email: String(email).toLowerCase().trim(),
      password,
      phone,
      city,
      role: 'seeker'
    });

    const token = signToken(user);
    return res.status(201).json({ token, user: user.toSafeJSON() });
  } catch (err) {
    next(err);
  }
}

async function registerWorker(req, res, next) {
  try {
    if (!handleValidation(req, res)) return;
    const { name, email, password, phone, city, service, hourlyRate, experience, bio } = req.body;

    const existing = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name,
      email: String(email).toLowerCase().trim(),
      password,
      phone,
      city,
      role: 'worker',
      service,
      hourlyRate: Number(hourlyRate),
      experience: experience || '1 yr',
      bio: bio || '',
      availability: 'Available'
    });

    const token = signToken(user);
    return res.status(201).json({ token, user: user.toSafeJSON() });
  } catch (err) {
    next(err);
  }
}

function blockAdminRegister(req, res) {
  return res.status(403).json({
    message: 'Admin accounts cannot be registered publicly.'
  });
}

async function getMe(req, res) {
  return res.json({ user: req.user });
}

module.exports = {
  loginSeeker: (req, res, next) => loginByRole('seeker', req, res, next),
  loginWorker: (req, res, next) => loginByRole('worker', req, res, next),
  loginAdmin: (req, res, next) => loginByRole('admin', req, res, next),
  loginGeneric: (req, res, next) => loginByRole(req.body.role || req.body.expectedRole || null, req, res, next),
  registerSeeker,
  registerWorker,
  blockAdminRegister,
  getMe
};
