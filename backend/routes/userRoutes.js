const router = require('express').Router();
const c = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { image } = require('../middleware/upload');

router.use(protect);
router.get('/profile', c.getProfile);
router.put('/profile', image.single('avatar'), c.updateProfile);
router.put('/password', c.changePassword);
module.exports = router;
