const router = require('express').Router();
const c = require('../controllers/course.controller');
const { authenticate } = require('../middleware/auth');

router.get('/', authenticate, c.getAllCourses);
router.get('/report/enrollment', authenticate, c.getEnrollmentReport);
router.get('/:courseId/sections', authenticate, c.getSections);
router.get('/:id', authenticate, c.getCourseById);

module.exports = router;
