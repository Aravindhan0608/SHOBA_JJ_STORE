import { Router } from 'express';
import { getProducts, getProductBySlug } from '../controllers/productController.js';
import { requireDb } from '../middlewares/requireDb.js';
import { validate } from '../middlewares/validate.js';
import { productQuerySchema, productSlugParamSchema } from '../validators/productValidator.js';

const router = Router();

router.get('/', validate(productQuerySchema, 'query'), requireDb, getProducts);
router.get('/:slug', validate(productSlugParamSchema, 'params'), requireDb, getProductBySlug);

export default router;
