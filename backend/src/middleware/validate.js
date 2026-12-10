const { validationResult } = require('express-validator');
const { ApiError } = require('./errorHandler');
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) { const e = new ApiError(400, 'Validation failed'); e.errors = errors.array(); return next(e); }
  next();
}
module.exports = { validate };
