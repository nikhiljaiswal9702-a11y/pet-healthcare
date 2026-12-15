const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: [true, 'Full name is required'], trim: true, maxlength: 80 },
    email: { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true },
    mobile: { type: String, required: [true, 'Mobile number is required'], trim: true },
    password: { type: String, required: true, minlength: 8, select: false },
    role: { type: String, enum: ['owner', 'vet', 'admin'], default: 'owner', index: true },
    avatar: { url: String, publicId: String },
    address: { line1: String, line2: String, city: String, state: String, postalCode: String, country: String },
    isActive: { type: Boolean, default: true },
    passwordChangedAt: Date,
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  if (!this.isNew) this.passwordChangedAt = new Date(Date.now() - 1000);
  next();
});
userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};
userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password; delete ret.resetPasswordToken; delete ret.resetPasswordExpires; delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
