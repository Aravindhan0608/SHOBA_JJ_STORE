import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { isTrustedOrigin } from './middlewares/originGuard.js';
import { apiLimiter } from './middlewares/rateLimiter.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';
import apiRouter from './routes/index.js';

const app = express();

// Trust only the single immediate reverse proxy hop on direct Vercel deployments.
if (process.env.VERCEL || env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

function shouldEnsureDatabaseConnection(req) {
  const path = req.path.length > 1 ? req.path.replace(/\/+$/, '') : req.path;
  if (req.method === 'GET' && path === '/health') return true;
  if (path === '/products' || path.startsWith('/products/')) return true;
  if (req.method === 'POST' && path === '/contact') return true;
  if (path.startsWith('/admin/') && path !== '/admin/logout') return true;
  return false;
}

async function ensureDatabaseMiddleware(req, _res, next) {
  if (
    env.NODE_ENV === 'test' ||
    !env.MONGODB_URI ||
    !shouldEnsureDatabaseConnection(req)
  ) {
    return next();
  }

  try {
    await connectDB(env.MONGODB_URI);
  } catch {
    // Sanitized error is logged in db.js; preserve /api/health output and requireDb 503 responses.
  }

  return next();
}

app.use(helmet());
app.use(
  cors({
    origin(requestOrigin, callback) {
      if (!requestOrigin || isTrustedOrigin(requestOrigin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json({ limit: '100kb' }));
app.use('/api', apiLimiter, ensureDatabaseMiddleware, apiRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
