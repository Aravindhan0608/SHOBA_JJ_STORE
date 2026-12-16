import bcrypt from 'bcryptjs';
import { Admin } from '../models/Admin.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  getAdminCookieOptions,
  getClearAdminCookieOptions,
  isJwtConfigured,
  signAdminToken,
} from '../middlewares/auth.js';

export const loginAdmin = asyncHandler(async (req, res) => {
  if (!isJwtConfigured()) {
    throw new AppError('Authentication service is not configured.', 503);
  }

  const { email, password } = req.validated.body;

  const admin = await Admin.findOne({ email }).select('+passwordHash');
  if (!admin) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isPasswordValid = await bcrypt.compare(password, admin.passwordHash);
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = signAdminToken(admin._id);
  res.cookie(env.COOKIE_NAME, token, getAdminCookieOptions());

  return res.status(200).json({
    success: true,
    admin: {
      id: admin._id,
      email: admin.email,
    },
  });
});

export function logoutAdmin(_req, res) {
  res.clearCookie(env.COOKIE_NAME, getClearAdminCookieOptions());

  return res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
}

export const getCurrentAdmin = asyncHandler(async (req, res) => {
  const admin = await Admin.findById(req.admin.id).select('-__v');
  if (!admin) {
    throw new AppError('Authentication required.', 401);
  }

  return res.status(200).json({
    success: true,
    admin: {
      id: admin._id,
      email: admin.email,
    },
  });
});
