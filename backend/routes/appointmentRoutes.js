const router = require('express').Router();
const c = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.route('/').get(c.list).post(authorize('owner'), c.create);
router.patch('/:id/status', authorize('vet', 'admin'), c.setStatus);
router.route('/:id').get(c.get).put(c.update).delete(c.cancel);
module.exports = router;
