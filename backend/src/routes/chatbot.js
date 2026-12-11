const router = require('express').Router();
const c = require('../controllers/chatbotController');

// InsureBot — rule-based, no external AI. Public endpoint (no login needed).
router.post('/message', c.postMessage);
module.exports = router;
