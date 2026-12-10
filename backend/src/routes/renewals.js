const router = require('express').Router();
const c = require('../controllers/renewalController');
const { auth } = require('../middleware/auth');
router.use(auth);
router.get('/', c.listRenewals);
router.post('/:id/renew', c.renewPolicy);
module.exports = router;
