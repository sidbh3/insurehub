const { store, newId } = require('../store/memoryStore');
const { ApiError, asyncHandler } = require('../middleware/errorHandler');
const { paginate } = require('../utils/pagination');
const { publicUser } = require('./authController');
const listAgents = asyncHandler(async (req, res) => {
  // Never leak password hashes: the nested user is a public projection.
  const agents = store.agents.map((a) => {
    const u = store.users.find((x) => x.id === (a.user?.toString?.() || a.user));
    return { ...a, user: u ? publicUser(u) : a.user };
  });
  const p = paginate(agents, req); res.json({ success: true, ...p });
});
const createAgent = asyncHandler(async (req, res) => {
  const { userId, specialization } = req.body;
  if (!userId) throw new ApiError(400, 'userId is required');
  const a = { id: newId(), user: userId, specialization: specialization || '', leads: [], createdAt: new Date() }; a._id = a.id; store.agents.push(a);
  res.status(201).json({ success: true, data: a });
});
const agentLeads = asyncHandler(async (req, res) => {
  const leads = store.leads.filter(l => (l.assignedAgent || '').toString() === req.params.id);
  const p = paginate(leads, req); res.json({ success: true, ...p });
});
module.exports = { listAgents, createAgent, agentLeads };
