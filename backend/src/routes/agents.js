const router = require('express').Router();
const c = require('../controllers/agentController');
const { auth } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
router.get('/', auth, c.listAgents);
router.post('/', auth, authorize('admin'), c.createAgent);
router.get('/:id/leads', auth, c.agentLeads);
module.exports = router;
