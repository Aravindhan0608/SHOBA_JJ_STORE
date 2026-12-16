import mongoose from 'mongoose';
import { env } from './env.js';

// Ensure query filters are sanitized against NoSQL operator injection.
mongoose.set('sanitizeFilter', true);

const MONGO_URI_RE = /^mongodb(\+srv)?:\/\/.+/i;
const PLACEHOLDER_TOKEN_RE = /<[^>]+>/;

let listenersBound = false;
let connectPromise = null;

export function sanitizeMongoErrorMessage(message = '') {
  return String(message).replace(/mongodb(\+srv)?:\/\/[^\s'"]+/gi, '[REDACTED_URI]');
}

export function isValidMongoUri(uri) {
  if (typeof uri !== 'string') return false;
  const trimmed = uri.trim();
  if (!trimmed || PLACEHOLDER_TOKEN_RE.test(trimmed)) return false;
  return MONGO_URI_RE.test(trimmed);
}

function bindConnectionListeners() {
  if (listenersBound) return;
  listenersBound = true;

  mongoose.connection.on('error', (err) => {
    console.error('MongoDB connection error:', sanitizeMongoErrorMessage(err?.message || 'Unknown error'));
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected.');
  });
}

/**
 * Connects to MongoDB only when a valid connection string is explicitly configured.
 * Never logs connection strings or credentials.
 */
export async function connectDB(uri = env.MONGODB_URI) {
  const trimmed = typeof uri === 'string' ? uri.trim() : '';

  if (!trimmed) {
    console.log('MongoDB connection skipped: MONGODB_URI is not configured.');
    return null;
  }

  if (!isValidMongoUri(trimmed)) {
    throw new Error('Invalid MONGODB_URI format. Expected a valid mongodb:// or mongodb+srv:// URI.');
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  bindConnectionListeners();

  if (!connectPromise) {
    connectPromise = mongoose
      .connect(trimmed, {
        serverSelectionTimeoutMS: 5000,
      })
      .then(() => {
        const dbName = mongoose.connection.name || 'database';
        console.log(`MongoDB connected (${dbName}).`);
        return mongoose.connection;
      })
      .catch((err) => {
        const safeMessage = sanitizeMongoErrorMessage(err?.message || 'Connection failed');
        console.error('MongoDB connection failed:', safeMessage);
        throw new Error(`MongoDB connection failed: ${safeMessage}`);
      })
      .finally(() => {
        connectPromise = null;
      });
  }

  return connectPromise;
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
