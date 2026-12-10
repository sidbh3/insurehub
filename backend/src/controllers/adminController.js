const { store } = require('../store/memoryStore');
const { asyncHandler } = require('../middleware/errorHandler');
const analytics = asyncHandler(async (req, res) => {
  const policies = store.policies, payments = store.payments, claims = store.claims;
  const totalPremium = policies.reduce((s, p) => s + (p.premium || 0), 0);
  const monthlySales = {};
  policies.forEach(p => { const k = new Date(p.createdAt).toISOString().slice(0, 7); monthlySales[k] = (monthlySales[k] || 0) + (p.premium || 0); });
  const categoryBreakdown = {};
  policies.forEach(p => { const plan = store.plans.find(x => x.id === (p.plan?.toString?.() || p.plan)); const c = plan?.category || 'unknown'; categoryBreakdown[c] = (categoryBreakdown[c] || 0) + 1; });
  // Sample aggregates so the dashboard is non-empty in demo mode
  const sample = policies.length === 0;
  res.json({ success: true, data: {
    totals: { users: store.users.length, plans: store.plans.length, policies: policies.length, claims: claims.length, payments: payments.length, leads: store.leads.length, totalPremium },
    monthlySales: sample ? { '2026-11': 452000, '2026-12': 318500 } : monthlySales,
    categoryBreakdown: sample ? { health: 42, car: 28, bike: 12, life: 18, travel: 9, 'family-health': 15, business: 4 } : categoryBreakdown,
    claimsByStatus: claims.reduce((a, c) => { a[c.status] = (a[c.status] || 0) + 1; return a; }, {}),
    sample,
  }});
});
module.exports = { analytics };
