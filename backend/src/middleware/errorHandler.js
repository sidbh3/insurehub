class ApiError extends Error { constructor(status, message){ super(message); this.status = status; } }
function errorHandler(err, req, res, next) {
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal server error';
  if (process.env.NODE_ENV !== 'production') console.error('[error]', status, message);
  res.status(status).json({ success: false, message, ...(err.errors ? { errors: err.errors } : {}) });
}
function notFound(req, res, next){ next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`)); }
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
module.exports = { ApiError, errorHandler, notFound, asyncHandler };
