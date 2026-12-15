const router = require('express').Router();
const c = require('../controllers/vetController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', c.list);
router.get('/:id/slots', c.slots);
module.exports = router;
