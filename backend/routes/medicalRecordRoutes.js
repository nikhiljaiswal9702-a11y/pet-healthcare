const router = require('express').Router();
const c = require('../controllers/medicalRecordController');
const { protect, authorize } = require('../middleware/auth');
const { documents } = require('../middleware/upload');

router.use(protect);
router.route('/').get(c.list).post(documents.array('files', 5), c.create);
router.route('/:id').get(c.get).put(authorize('vet', 'admin'), c.update).delete(authorize('owner'), c.remove);
module.exports = router;
