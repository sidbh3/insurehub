const { ApiError } = require('./errorHandler');
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(new ApiError(401, 'Not authenticated'));
    if (!roles.includes(req.user.role)) return next(new ApiError(403, 'Forbidden: insufficient role'));
    next();
  };
}
module.exports = { authorize };
