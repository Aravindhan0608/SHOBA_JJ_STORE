import path from 'node:path';
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ path: path.resolve(import.meta.dirname, '../../.env') });

const EXPIRES_IN_RE = /^\d+(ms|s|m|h|d|w)?$/i;

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  CLIENT_URL: z.string().url().default('http://localhost:5173'),
  MONGODB_URI: z.string().optional().default(''),
  JWT_SECRET: z.string().optional().default(''),
  JWT_EXPIRES_IN: z
    .string()
    .trim()
    .regex(EXPIRES_IN_RE, 'JWT_EXPIRES_IN must be a valid duration such as 1d, 12h, or 30m.')
    .default('1d'),
  COOKIE_NAME: z.string().trim().min(1).default('shoba_admin_token'),
  COOKIE_SECURE: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === 'true')),
  COOKIE_SAME_SITE: z.enum(['strict', 'lax', 'none']).default('lax'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const cookieSecure = parsed.data.COOKIE_SECURE ?? parsed.data.NODE_ENV === 'production';

if (parsed.data.COOKIE_SAME_SITE === 'none' && !cookieSecure) {
  console.error('Invalid environment configuration: COOKIE_SAME_SITE=none requires COOKIE_SECURE=true.');
  process.exit(1);
}

const clientOrigin = new URL(parsed.data.CLIENT_URL).origin;

export const env = {
  ...parsed.data,
  CLIENT_URL: clientOrigin,
  COOKIE_SECURE: cookieSecure,
};
