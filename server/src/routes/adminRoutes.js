import { Router } from 'express';
import { getCurrentAdmin, loginAdmin, logoutAdmin } from '../controllers/adminAuthController.js';
import { getDashboardStats } from '../controllers/adminDashboardController.js';
import {
  createAdminProduct,
  deleteAdminProduct,
  getAdminProduct,
  listAdminProducts,
  updateAdminProduct,
  updateAdminProductStatus,
} from '../controllers/adminProductController.js';
import { requireAdmin } from '../middlewares/auth.js';
import { requireTrustedOrigin } from '../middlewares/originGuard.js';
import { adminLoginLimiter, adminReadLimiter } from '../middlewares/rateLimiter.js';
import { requireDb } from '../middlewares/requireDb.js';
import { validate } from '../middlewares/validate.js';
import { adminLoginSchema } from '../validators/adminAuthValidator.js';
import {
  adminProductQuerySchema,
  createProductSchema,
  productIdentifierParamSchema,
  productStatusSchema,
  updateProductSchema,
} from '../validators/productValidator.js';

const router = Router();

// Single-admin authentication (no public registration route)
router.post(
  '/login',
  requireTrustedOrigin,
  adminLoginLimiter,
  validate(adminLoginSchema, 'body'),
  requireDb,
  loginAdmin
);
router.post('/logout', requireTrustedOrigin, logoutAdmin);
router.get('/me', requireAdmin, requireDb, getCurrentAdmin);
router.get('/dashboard/stats', requireAdmin, adminReadLimiter, requireDb, getDashboardStats);

// Protected product management routes
router.get('/products', requireAdmin, adminReadLimiter, validate(adminProductQuerySchema, 'query'), requireDb, listAdminProducts);
router.post(
  '/products',
  requireAdmin,
  requireTrustedOrigin,
  validate(createProductSchema, 'body'),
  requireDb,
  createAdminProduct
);
router.get(
  '/products/:identifier',
  requireAdmin,
  adminReadLimiter,
  validate(productIdentifierParamSchema, 'params'),
  requireDb,
  getAdminProduct
);
router.put(
  '/products/:identifier',
  requireAdmin,
  requireTrustedOrigin,
  validate(productIdentifierParamSchema, 'params'),
  validate(updateProductSchema, 'body'),
  requireDb,
  updateAdminProduct
);
router.patch(
  '/products/:identifier/status',
  requireAdmin,
  requireTrustedOrigin,
  validate(productIdentifierParamSchema, 'params'),
  validate(productStatusSchema, 'body'),
  requireDb,
  updateAdminProductStatus
);
router.delete(
  '/products/:identifier',
  requireAdmin,
  requireTrustedOrigin,
  validate(productIdentifierParamSchema, 'params'),
  requireDb,
  deleteAdminProduct
);

export default router;
