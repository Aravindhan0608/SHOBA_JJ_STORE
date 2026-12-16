import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const MIN_SECRET_LENGTH = 32;
const JWT_ISSUER = 'shoba-jj-store';
const JWT_AUDIENCE = 'shoba-admin';

export function parseExpiresInMs(expiresIn) {
  const match = String(expiresIn).trim().match(/^(\d+)(ms|s|m|h|d|w)?$/i);
  if (!match) return 24 * 60 * 60 * 1000;
  const value = Number(match[1]);
  const unit = (match[2] || 's').toLowerCase();
  const multipliers = {
    ms: 1,
    s: 1000,
    m: 60_000,
    h: 3_600_000,
    d: 86_400_000,
    w: 604_800_000,
  };
  return value * (multipliers[unit] || 1000);
}

export function isJwtConfigured() {
  return (
    typeof env.JWT_SECRET === 'string' &&
    env.JWT_SECRET.length >= MIN_SECRET_LENGTH &&
    !env.JWT_SECRET.startsWith('replace_with_')
  );
}

export function getClearAdminCookieOptions() {
  return {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: env.COOKIE_SAME_SITE,
    path: '/api',
  };
}

export function getAdminCookieOptions() {
  return {
    ...getClearAdminCookieOptions(),
    maxAge: parseExpiresInMs(env.JWT_EXPIRES_IN),
  };
}

export function signAdminToken(adminId) {
  return jwt.sign({ sub: String(adminId), role: 'admin' }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
    algorithm: 'HS256',
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  });
}

export function verifyAdminToken(token) {
  return jwt.verify(token, env.JWT_SECRET, {
    algorithms: ['HS256'],
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  });
}

export function getVerifiedAdminFromRequest(req) {
  const token = req?.cookies?.[env.COOKIE_NAME];
  if (!token || !isJwtConfigured()) {
    return null;
  }

  try {
    const payload = verifyAdminToken(token);
    if (!payload?.sub || payload?.role !== 'admin') {
      return null;
    }

    return { id: String(payload.sub), role: 'admin' };
  } catch {
    return null;
  }
}

export function requireAdmin(req, _res, next) {
  const token = req.cookies?.[env.COOKIE_NAME];
  if (!token) {
    return next(new AppError('Authentication required.', 401));
  }

  if (!isJwtConfigured()) {
    return next(new AppError('Authentication service is not configured.', 503));
  }

  const admin = getVerifiedAdminFromRequest(req);
  if (!admin) {
    return next(new AppError('Authentication required.', 401));
  }

  req.admin = admin;
  return next();
}
