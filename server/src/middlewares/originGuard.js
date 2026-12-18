import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export function normalizeOrigin(originHeader) {
  if (typeof originHeader !== 'string') {
    return null;
  }

  const trimmed = originHeader.trim();
  if (!trimmed) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}

export function isTrustedOrigin(originHeader, trustedOrigins = env.TRUSTED_ORIGINS) {
  const normalized = normalizeOrigin(originHeader);
  if (!normalized || !Array.isArray(trustedOrigins)) {
    return false;
  }
  return trustedOrigins.includes(normalized);
}

export function requireTrustedOrigin(req, _res, next) {
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }

  const originHeader = req.get('origin');
  if (!originHeader) {
    return next(new AppError('Forbidden: request origin header is required.', 403));
  }

  const parsedOrigin = normalizeOrigin(originHeader);
  if (!parsedOrigin) {
    return next(new AppError('Forbidden: invalid request origin.', 403));
  }

  if (!isTrustedOrigin(parsedOrigin)) {
    return next(new AppError('Forbidden: untrusted request origin.', 403));
  }

  return next();
}
