import { Router } from 'express';
import { getHealth } from '../controllers/healthController.js';
import productRoutes from './productRoutes.js';
import categoryRoutes from './categoryRoutes.js';
import contactRoutes from './contactRoutes.js';
import adminRoutes from './adminRoutes.js';

const router = Router();

router.get('/health', getHealth);
router.use('/products', productRoutes);
router.use('/categories', categoryRoutes);
router.use('/contact', contactRoutes);
router.use('/admin', adminRoutes);

export default router;
