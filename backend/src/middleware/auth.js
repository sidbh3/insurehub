const jwt = require('jsonwebtoken');
const config = require('../config');
const { ApiError } = require('./errorHandler');
function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next(new ApiError(401, 'No token provided'));
  try {
    const decoded = jwt.verify(token, config.jwtAccessSecret);
    req.user = { id: decoded.id || decoded.sub, email: decoded.email, role: decoded.role, name: decoded.name };
    next();
  } catch (e) { next(new ApiError(401, 'Invalid or expired token')); }
}
module.exports = { auth };
