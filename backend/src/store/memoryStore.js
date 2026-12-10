// In-memory store used when MongoDB is unavailable (sample/demo mode).
const bcrypt = require('bcryptjs');
const { SEED_PROVIDERS, SEED_PLANS } = require('../seed');
const crypto = require('crypto');
const id = () => crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2);
function demoUser(email, name, role, password) {
  return { id: id(), _id: undefined, name, email, password: bcrypt.hashSync(password, 10), phone: '+91 98765 43210', role, address: 'Noida, India', familyMembers: [], createdAt: new Date(), updatedAt: new Date() };
}
// _id mirrors id for Mongoose-shaped responses
function withId(u){ u._id = u.id; return u; }
const store = {
  users: [ withId(demoUser('demo@insurehub.in','Demo Customer','customer','Demo1234')),
           withId(demoUser('admin@insurehub.in','Admin User','admin','Admin1234')),
           withId(demoUser('agent@insurehub.in','Agent User','agent','Agent1234')) ],
  providers: SEED_PROVIDERS.map(p=>({ ...p, _id: p.id })),
  plans: SEED_PLANS.map(p=>({ ...p, _id: p.id, providerName: p.provider })),
  quotations: [], policies: [], claims: [], payments: [], agents: [], leads: [], notifications: [],
  refreshTokens: new Map(), // hashed refresh token -> userId
  resetTokens: new Map(), // token -> {userId, expires}
};
store.agents.push({ id: id(), _id: store.agents.length?undefined:undefined, user: store.users[2].id, specialization: 'Health & Motor', leads: [], createdAt: new Date() });
store.agents[0]._id = store.agents[0].id;
// sample notifications for demo user
store.notifications.push({ id: id(), _id: '', user: store.users[0].id, title: 'Welcome to InsureHub', message: 'Compare and buy insurance in minutes.', type: 'info', read: false, createdAt: new Date() });
store.notifications[0]._id = store.notifications[0].id;
function newId(){ const v=id(); return v; }
module.exports = { store, newId };
