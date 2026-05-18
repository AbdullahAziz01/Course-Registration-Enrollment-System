const router = require('express').Router();
const c = require('../controllers/student.controller');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/', authenticate, authorize('Admin', 'Instructor'), c.getAll);

router.get('/:id', authenticate, c.getById);
router.get('/:id/enrollments', authenticate, c.getEnrollments);
router.get('/:id/schedule', authenticate, c.getSchedule);

module.exports = router;
