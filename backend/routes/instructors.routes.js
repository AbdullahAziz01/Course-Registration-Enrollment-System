const router = require('express').Router();
const c = require('../controllers/instructors.controller');
const { authenticate } = require('../middleware/auth');

router.get('/', authenticate, c.getAll);

module.exports = router;
