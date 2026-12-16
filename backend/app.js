require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { ApiError } = require('./utils/helpers');
const { protect, authorize } = require('./middleware/auth');
const { notFound, errorHandler } = require('./middleware/error');
const reminders = require('./services/reminderService');

const app = express();
const origins = (process.env.CLIENT_URL || '').split(',').map((s) => s.trim().replace(/\/$/, '')).filter(Boolean);

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || !origins.length || origins.includes(origin)) return cb(null, true);
    cb(new ApiError(403, 'Origin not allowed by CORS'));
  },
}));
app.use(express.json({ limit: '1mb' }));

app.get('/', (req, res) => res.json({ name: 'PawCare API', status: 'ok' }));
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

// Connect to MongoDB (cached – safe for serverless) before any data route.
app.use('/api', async (req, res, next) => {
  try { await connectDB(); next(); } catch (e) { console.error(e.message); next(new ApiError(503, 'Database connection failed')); }
});

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/pets', require('./routes/petRoutes'));
app.use('/api/veterinarians', require('./routes/vetRoutes'));
app.use('/api/appointments', require('./routes/appointmentRoutes'));
app.use('/api/prescriptions', require('./routes/prescriptionRoutes'));
app.use('/api/medical-records', require('./routes/medicalRecordRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/chat', require('./routes/chatRoutes'));
app.use('/api/dashboard', protect, authorize('owner'), require('./controllers/dashboardController').overview);

// Daily reminder job (Vercel Cron sends "Authorization: Bearer <CRON_SECRET>")
app.get('/api/cron/reminders', async (req, res, next) => {
  try {
    if (!process.env.CRON_SECRET || req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) throw new ApiError(401, 'Unauthorized');
    res.json({ created: await reminders.run() });
  } catch (e) { next(e); }
});

app.use(notFound);
app.use(errorHandler);

module.exports = app;
