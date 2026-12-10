const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const config = require('../config');
function signAccess(user) {
  return jwt.sign({ id: user.id || user._id?.toString(), email: user.email, role: user.role, name: user.name }, config.jwtAccessSecret, { expiresIn: config.jwtAccessExpires });
}
function signRefresh(user) {
  return jwt.sign({ id: user.id || user._id?.toString() }, config.jwtRefreshSecret, { expiresIn: config.jwtRefreshExpires });
}
function hashToken(t){ return crypto.createHash('sha256').update(t).digest('hex'); }
module.exports = { signAccess, signRefresh, hashToken };
