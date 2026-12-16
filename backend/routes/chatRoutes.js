const router = require('express').Router();
const c = require('../controllers/chatController');
const { protect, authorize } = require('../middleware/auth');
const rateLimit = require('../middleware/rateLimit');

// Public PawBot (landing page, no login)
router.post('/public', rateLimit({ max: 15, windowMs: 60_000 }), c.publicChat);

// Personal PawBot (logged-in pet owners only)
router.post('/personal', protect, authorize('owner'), rateLimit({ max: 30, windowMs: 60_000, keyFn: (req) => String(req.user._id) }), c.personalChat);

module.exports = router;
