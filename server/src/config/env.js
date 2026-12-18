import path from 'node:path';
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ path: path.resolve(import.meta.dirname, '../../.env') });

const EXPIRES_IN_RE = /^\d+(ms|s|m|h|d|w)?$/i;
const LOCALHOST_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]', '0.0.0.0']);

function isLocalhostHostname(hostname = '') {
  const normalized = hostname.toLowerCase();
  return LOCALHOST_HOSTS.has(normalized) || normalized.endsWith('.localhost');
}

function parseHttpOrigin(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  CLIENT_URL: z.string().trim().optional(),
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

export function parseEnvConfig(rawEnv = process.env) {
  const parsed = envSchema.safeParse(rawEnv);
  if (!parsed.success) {
    return {
      success: false,
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  const isProduction = parsed.data.NODE_ENV === 'production';
  const rawClientUrl = parsed.data.CLIENT_URL;

  if (isProduction && !rawClientUrl) {
    return {
      success: false,
      errors: { CLIENT_URL: ['CLIENT_URL is required in production.'] },
    };
  }

  const effectiveClientUrl = rawClientUrl || 'http://localhost:5173';
  const parsedClientUrl = parseHttpOrigin(effectiveClientUrl);
  if (!parsedClientUrl) {
    return {
      success: false,
      errors: { CLIENT_URL: ['CLIENT_URL must be a valid http or https URL.'] },
    };
  }

  if (isProduction && isLocalhostHostname(parsedClientUrl.hostname)) {
    return {
      success: false,
      errors: { CLIENT_URL: ['CLIENT_URL cannot use localhost in production.'] },
    };
  }

  const cookieSecure = parsed.data.COOKIE_SECURE ?? isProduction;

  if (parsed.data.COOKIE_SAME_SITE === 'none' && !cookieSecure) {
    return {
      success: false,
      errors: {
        COOKIE_SAME_SITE: ['Invalid environment configuration: COOKIE_SAME_SITE=none requires COOKIE_SECURE=true.'],
      },
    };
  }

  const clientOrigin = parsedClientUrl.origin;

  return {
    success: true,
    env: {
      ...parsed.data,
      CLIENT_URL: clientOrigin,
      TRUSTED_ORIGINS: [clientOrigin],
      COOKIE_SECURE: cookieSecure,
    },
  };
}

const configResult = parseEnvConfig(process.env);

if (!configResult.success) {
  console.error('Invalid environment configuration:', configResult.errors);
  process.exit(1);
}

export const env = configResult.env;
