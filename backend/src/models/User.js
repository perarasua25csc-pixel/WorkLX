const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    phone: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    role: {
      type: String,
      enum: ['seeker', 'worker', 'admin'],
      required: true
    },
    // Worker-specific profile fields
    service: { type: String, trim: true, default: '' },
    hourlyRate: { type: Number, min: 0, default: 0 },
    experience: { type: String, trim: true, default: '1 yr' },
    availability: {
      type: String,
      enum: ['Available', 'Busy', 'Offline'],
      default: 'Available'
    },
    bio: { type: String, trim: true, maxlength: 500, default: '' },
    rating: { type: Number, min: 0, max: 5, default: 5 },
    reviewsCount: { type: Number, min: 0, default: 0 }
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toSafeJSON = function toSafeJSON() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
