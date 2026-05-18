const router = require('express').Router();
const c = require('../controllers/enrollment.controller');
const { authenticate } = require('../middleware/auth');

router.post('/enroll', authenticate, c.enroll);
router.post('/drop', authenticate, c.drop);
router.get('/waitlist/:sectionId', authenticate, c.getWaitlist);

module.exports = router;
