const router = require('express').Router();
const c = require('../controllers/petController');
const { protect, authorize } = require('../middleware/auth');
const { image } = require('../middleware/upload');

router.use(protect, authorize('owner')); // each owner only ever touches their own pets
router.route('/').get(c.list).post(image.single('photo'), c.create);
router.route('/:id').get(c.get).put(image.single('photo'), c.update).delete(c.remove);
module.exports = router;
