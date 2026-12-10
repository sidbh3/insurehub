const router = require('express').Router();
const c = require('../controllers/compareController');
router.post('/', c.comparePlans);
module.exports = router;
