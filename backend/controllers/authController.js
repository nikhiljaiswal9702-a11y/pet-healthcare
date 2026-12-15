const crypto = require('crypto');
const User = require('../models/User');
const { ApiError, asyncHandler, str, emailRe, mobileRe } = require('../utils/helpers');
const signToken = require('../utils/token');
const sendEmail = require('../utils/sendEmail');
const { notify } = require('../services/notificationService');

const strongPassword = (p) => typeof p === 'string' && p.length >= 8 && /[A-Za-z]/.test(p) && /\d/.test(p);
const session = (user, res, status = 200) => res.status(status).json({ data: { token: signToken(user._id), user } });

exports.register = asyncHandler(async (req, res) => {
  const fullName = str(req.body.fullName);
  const email = str(req.body.email).toLowerCase();
  const mobile = str(req.body.mobile);
  const { password } = req.body;
  if (fullName.length < 2) throw new ApiError(400, 'Please enter your full name');
  if (!emailRe.test(email)) throw new ApiError(400, 'Please enter a valid email address');
  if (!mobileRe.test(mobile)) throw new ApiError(400, 'Please enter a valid mobile number');
  if (!strongPassword(password)) throw new ApiError(400, 'Password must be at least 8 characters and include a letter and a number');
  if (await User.exists({ email })) throw new ApiError(409, 'An account with this email already exists');

  const user = await User.create({ fullName, email, mobile, password, role: 'owner' }); // public signup is always an owner
  await notify(user._id, { type: 'system', title: 'Welcome to PawCare 🐾', message: 'Add your first pet to get started.', link: '/pets' });
  session(user, res, 201);
});

exports.login = asyncHandler(async (req, res) => {
  const email = str(req.body.email).toLowerCase();
  const password = req.body.password;
  if (!email || !password) throw new ApiError(400, 'Email and password are required');
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) throw new ApiError(401, 'Invalid email or password');
  if (!user.isActive) throw new ApiError(403, 'This account has been disabled');
  session(user, res);
});

// JWTs are stateless; the client discards the token. Endpoint exists for symmetry / future token blacklists.
exports.logout = (req, res) => res.json({ message: 'Logged out' });

exports.me = (req, res) => res.json({ data: req.user });

exports.forgotPassword = asyncHandler(async (req, res) => {
  const email = str(req.body.email).toLowerCase();
  if (!emailRe.test(email)) throw new ApiError(400, 'Please enter a valid email address');
  const out = { message: 'If an account exists for that email, a password reset link has been sent.' };
  const user = await User.findOne({ email });
  if (user) {
    const raw = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(raw).digest('hex');
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000);
    await user.save({ validateBeforeSave: false });
    const url = `${(process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim()}/reset-password/${raw}`;
    let sent = false;
    try {
      sent = await sendEmail({
        to: user.email,
        subject: 'Reset your PawCare password',
        text: `Reset your password using this link (valid for 1 hour): ${url}`,
        html: `<p>Hi ${user.fullName},</p><p>Click below to reset your password (valid for 1 hour):</p><p><a href="${url}">Reset password</a></p>`,
      });
    } catch (e) { console.error('Email failed:', e.message); }
    if (!sent && process.env.NODE_ENV !== 'production') {
      console.log('[DEV] Password reset link:', url);
      out.devResetUrl = url; // only exposed outside production
    }
  }
  res.json(out);
});

exports.resetPassword = asyncHandler(async (req, res) => {
  const { password } = req.body;
  if (!strongPassword(password)) throw new ApiError(400, 'Password must be at least 8 characters and include a letter and a number');
  const hashed = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({ resetPasswordToken: hashed, resetPasswordExpires: { $gt: new Date() } }).select('+password');
  if (!user) throw new ApiError(400, 'This reset link is invalid or has expired');
  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();
  session(user, res);
});
