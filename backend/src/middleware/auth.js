const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const config = require('../config');
const { ApiError } = require('./errorHandler');
const { isConnected } = require('../config/db');
const { store } = require('../store/memoryStore');

// Tokens issued before the MongoDB switch carry the in-memory demo user's
// UUID id (e.g. 8be92355-...). Mongoose models expect an ObjectId user, so a
// UUID token makes Policy/Claim/Quotation creation fail with
// "Cast to ObjectId failed". Map such tokens to the real Mongo user by email
// when the DB is connected; in-memory mode keeps the UUID as-is.
async function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next(new ApiError(401, 'No token provided'));
  try {
    const decoded = jwt.verify(token, config.jwtAccessSecret);
    req.user = { id: decoded.id || decoded.sub, email: decoded.email, role: decoded.role, name: decoded.name };
    const id = String(req.user.id || '');
    if (id && !mongoose.Types.ObjectId.isValid(id) && isConnected() && req.user.email) {
      try {
        const User = require('../models/User');
        const dbUser = await User.findOne({ email: req.user.email });
        if (dbUser) req.user.id = dbUser._id.toString();
        else {
          // Demo user not seeded in Mongo yet — seed it now from the memory record.
          const mem = store.users.find((u) => u.email === req.user.email);
          if (mem) {
            const { ensureDemoUsers } = require('../seed');
            await ensureDemoUsers();
            const seeded = await User.findOne({ email: req.user.email });
            if (seeded) req.user.id = seeded._id.toString();
          }
        }
      } catch (e) { console.warn('[auth] Could not map legacy token id to Mongo user:', e.message); }
    }
    next();
  } catch (e) { next(new ApiError(401, 'Invalid or expired token')); }
}
module.exports = { auth };
