import rateLimit, { ipKeyGenerator } from 'express-rate-limit';
import { getVerifiedAdminFromRequest } from './auth.js';

const ADMIN_READ_EXACT_PATHS = new Set([
  '/admin/dashboard/stats',
  '/admin/products',
]);

const ADMIN_READ_ITEM_PATTERNS = [
  /^\/admin\/products\/[^/]+$/,
];

export function isAdminReadPath(path = '') {
  const normalized = path.length > 1 ? path.replace(/\/+$/, '') : path;
  if (ADMIN_READ_EXACT_PATHS.has(normalized)) {
    return true;
  }
  return ADMIN_READ_ITEM_PATTERNS.some((pattern) => pattern.test(normalized));
}

export function isVerifiedAdminReadRequest(req) {
  if (req.method !== 'GET' || !isAdminReadPath(req.path)) {
    return false;
  }
  return getVerifiedAdminFromRequest(req) !== null;
}

export function createRateLimiter({
  windowMs = 15 * 60 * 1000,
  max = 100,
  message = 'Too many requests, please try again later.',
  skip,
  keyGenerator,
} = {}) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { message },
    ...(skip ? { skip } : {}),
    ...(keyGenerator ? { keyGenerator } : {}),
  });
}

export const apiLimiter = createRateLimiter({
  skip: isVerifiedAdminReadRequest,
});

// Dedicated bucket for authenticated admin dashboard/catalog read queries
// (~40 req/min sustained across StrictMode mounts, debounced filters, and refreshes)
// so routine admin browsing cannot exhaust the shared public IP bucket.
export const adminReadLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 600,
  message: 'Too many admin read requests. Please try again later.',
  keyGenerator: (req) =>
    req.admin?.id ? `admin:${req.admin.id}` : ipKeyGenerator(req.ip || '127.0.0.1'),
});

export const contactLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many contact submissions. Please try again later.',
});

export const adminLoginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many login attempts. Please try again later.',
});
