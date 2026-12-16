// Usage: npm run create-admin -- you@example.com YourPassword123
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

(async () => {
  const [email, password] = process.argv.slice(2);
  if (!email || !password || password.length < 8) throw new Error('Give an email and a password of 8+ characters');
  await connectDB();
  const user = (await User.findOne({ email: email.toLowerCase() }).select('+password'))
    || new User({ fullName: 'Admin', mobile: '9999999999', email });
  user.role = 'admin';
  user.password = password;
  await user.save();
  console.log('Admin ready: ' + user.email);
})().catch((e) => { console.error(e.message); process.exitCode = 1; }).finally(() => mongoose.disconnect());
