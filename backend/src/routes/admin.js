const router = require('express').Router();
const c = require('../controllers/adminController');
const { auth } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
router.use(auth, authorize('admin'));
router.get('/analytics', c.analytics);
module.exports = router;
