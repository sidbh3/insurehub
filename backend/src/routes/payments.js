const router = require('express').Router();
const c = require('../controllers/paymentController');
const { auth } = require('../middleware/auth');
router.use(auth);
router.post('/', c.createPayment);
router.post('/verify', c.verifyPayment);
router.get('/', c.listPayments);
module.exports = router;
