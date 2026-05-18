const router = require('express').Router();
const c = require('../controllers/admin.controller');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.use(authorize('Admin'));

router.get('/dashboard', c.getDashboardStats);
router.get('/audit-log', c.getAuditLog);
router.get('/query-metrics', c.getQueryMetrics);
router.get('/index-analysis', c.getIndexAnalysis);
router.get('/backup-history', c.getBackupHistory);
router.get('/users', c.getUsers);
router.get('/students', c.searchStudents);
router.patch('/enrollments/:id/status', c.updateEnrollmentStatus);

router.post('/test-concurrency', c.testConcurrency);
router.post('/backup', c.triggerBackup);
router.patch('/users/:id/toggle', c.toggleUserStatus);

module.exports = router;
