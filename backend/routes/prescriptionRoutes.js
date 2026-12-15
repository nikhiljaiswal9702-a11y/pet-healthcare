const router = require('express').Router();
const c = require('../controllers/prescriptionController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.route('/').get(c.list).post(authorize('vet', 'admin'), c.create);
router.route('/:id').get(c.get).put(authorize('vet', 'admin'), c.update);
module.exports = router;
