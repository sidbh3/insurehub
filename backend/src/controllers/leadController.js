const { store, newId } = require('../store/memoryStore');
const { ApiError, asyncHandler } = require('../middleware/errorHandler');
const { paginate } = require('../utils/pagination');
const listLeads = asyncHandler(async (req, res) => {
  let leads = [...store.leads];
  if (req.query.status) leads = leads.filter(l => l.status === req.query.status);
  if (req.query.category) leads = leads.filter(l => l.category === req.query.category);
  const p = paginate(leads.reverse(), req); res.json({ success: true, ...p });
});
const createLead = asyncHandler(async (req, res) => {
  const { name, email, phone, category, source } = req.body;
  if (!name) throw new ApiError(400, 'name is required');
  const l = { id: newId(), name, email: email || '', phone: phone || '', category: category || null, source: source || 'website', status: 'New', assignedAgent: null, createdAt: new Date(), updatedAt: new Date() }; l._id = l.id; store.leads.push(l);
  res.status(201).json({ success: true, data: l });
});
const getLead = asyncHandler(async (req, res) => {
  const l = store.leads.find(x => x.id === req.params.id); if (!l) throw new ApiError(404, 'Lead not found');
  res.json({ success: true, data: l });
});
const updateLead = asyncHandler(async (req, res) => {
  const l = store.leads.find(x => x.id === req.params.id); if (!l) throw new ApiError(404, 'Lead not found');
  Object.assign(l, req.body, { updatedAt: new Date() }); res.json({ success: true, data: l });
});
const updateLeadStatus = asyncHandler(async (req, res) => {
  const l = store.leads.find(x => x.id === req.params.id); if (!l) throw new ApiError(404, 'Lead not found');
  l.status = req.body.status; l.updatedAt = new Date(); res.json({ success: true, data: l });
});
const deleteLead = asyncHandler(async (req, res) => {
  const i = store.leads.findIndex(x => x.id === req.params.id); if (i >= 0) store.leads.splice(i, 1);
  res.json({ success: true, message: 'Lead deleted' });
});
module.exports = { listLeads, createLead, getLead, updateLead, updateLeadStatus, deleteLead };
