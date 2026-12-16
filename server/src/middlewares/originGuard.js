import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export function requireTrustedOrigin(req, _res, next) {
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }

  const originHeader = req.get('origin');
  if (!originHeader) {
    return next(new AppError('Forbidden: request origin header is required.', 403));
  }

  let parsedOrigin;
  try {
    parsedOrigin = new URL(originHeader).origin;
  } catch {
    return next(new AppError('Forbidden: invalid request origin.', 403));
  }

  if (parsedOrigin !== env.CLIENT_URL) {
    return next(new AppError('Forbidden: untrusted request origin.', 403));
  }

  return next();
}
