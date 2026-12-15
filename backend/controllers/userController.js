const User = require('../models/User');
const { ApiError, asyncHandler, str, emailRe, mobileRe } = require('../utils/helpers');
const { uploadFile, deleteFile } = require('../services/uploadService');
const signToken = require('../utils/token');

exports.getProfile = (req, res) => res.json({ data: req.user });

exports.updateProfile = asyncHandler(async (req, res) => {
  const user = req.user;
  const b = req.body;
  if (b.fullName !== undefined) {
    if (str(b.fullName).length < 2) throw new ApiError(400, 'Please enter your full name');
    user.fullName = str(b.fullName);
  }
  if (b.email !== undefined) {
    const email = str(b.email).toLowerCase();
    if (!emailRe.test(email)) throw new ApiError(400, 'Please enter a valid email address');
    if (email !== user.email && (await User.exists({ email, _id: { $ne: user._id } }))) throw new ApiError(409, 'That email is already in use');
    user.email = email;
  }
  if (b.mobile !== undefined) {
    if (!mobileRe.test(str(b.mobile))) throw new ApiError(400, 'Please enter a valid mobile number');
    user.mobile = str(b.mobile);
  }
  if (b.address !== undefined) {
    let a = b.address;
    if (typeof a === 'string') { try { a = JSON.parse(a); } catch { a = {}; } }
    const keys = ['line1', 'line2', 'city', 'state', 'postalCode', 'country'];
    user.address = keys.reduce((o, k) => ({ ...o, [k]: str(a?.[k]) }), {});
  }
  if (req.file) {
    const old = user.avatar?.publicId;
    const up = await uploadFile(req.file, 'pet-healthcare/avatars');
    user.avatar = { url: up.url, publicId: up.publicId };
    deleteFile(old);
  }
  await user.save();
  res.json({ data: user });
});

exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) throw new ApiError(400, 'Current and new password are required');
  if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
    throw new ApiError(400, 'New password must be at least 8 characters and include a letter and a number');
  }
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) throw new ApiError(401, 'Current password is incorrect');
  user.password = newPassword;
  await user.save();
  res.json({ message: 'Password updated', data: { token: signToken(user._id) } }); // fresh token: old ones are invalidated
});
