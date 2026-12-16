import { AppError } from '../utils/AppError.js';
import { sanitizeMongoErrorMessage } from '../config/db.js';

export function notFoundHandler(req, _res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ message: 'Invalid JSON request body.' });
  }

  if (err?.name === 'ValidationError') {
    const firstError = Object.values(err.errors || {})[0];
    return res.status(400).json({ message: firstError?.message || 'Validation failed.' });
  }

  if (err?.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid resource identifier.' });
  }

  if (err?.code === 11000) {
    if (err?.keyPattern?.slug || err?.keyValue?.slug) {
      return res.status(409).json({ message: 'A product with this slug already exists.' });
    }
    return res.status(409).json({ message: 'A record with this unique value already exists.' });
  }

  if (err?.name === 'JsonWebTokenError' || err?.name === 'TokenExpiredError') {
    return res.status(401).json({ message: 'Authentication required.' });
  }

  const isOperational = Boolean(err?.isOperational);
  const statusCode = isOperational && Number.isInteger(err.statusCode) ? err.statusCode : 500;
  const isServerError = statusCode >= 500;

  if (isServerError) {
    console.error(sanitizeMongoErrorMessage(err?.message || 'Internal server error'));
  }

  const message = isOperational ? err.message : 'Internal server error.';
  return res.status(statusCode).json({ message });
}
