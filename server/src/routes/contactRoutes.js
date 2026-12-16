import { Router } from 'express';
import { createContactMessage } from '../controllers/contactController.js';
import { contactLimiter } from '../middlewares/rateLimiter.js';
import { requireDb } from '../middlewares/requireDb.js';
import { validate } from '../middlewares/validate.js';
import { contactBodySchema } from '../validators/contactValidator.js';

const router = Router();

router.post('/', contactLimiter, validate(contactBodySchema, 'body'), requireDb, createContactMessage);

export default router;
