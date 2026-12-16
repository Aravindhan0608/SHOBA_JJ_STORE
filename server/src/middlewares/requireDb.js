import mongoose from 'mongoose';
import { AppError } from '../utils/AppError.js';

export function requireDb(_req, _res, next) {
  if (mongoose.connection.readyState !== 1) {
    return next(new AppError('Service temporarily unavailable. Please try again later.', 503));
  }
  return next();
}
