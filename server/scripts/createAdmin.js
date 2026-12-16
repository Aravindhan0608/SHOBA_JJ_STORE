import path from 'node:path';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { env } from '../src/config/env.js';
import { connectDB, disconnectDB, sanitizeMongoErrorMessage } from '../src/config/db.js';
import { Admin } from '../src/models/Admin.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const BCRYPT_ROUNDS = 12;

const bootstrapSchema = z.object({
  email: z
    .string({ error: 'Admin email is required.' })
    .trim()
    .toLowerCase()
    .regex(EMAIL_RE, 'Please provide a valid admin email address.'),
  password: z
    .string({ error: 'Admin password is required.' })
    .min(12, 'Password must be at least 12 characters long.')
    .max(128, 'Password must be 128 characters or fewer.')
    .refine((val) => /[A-Z]/.test(val), 'Password must include at least one uppercase letter.')
    .refine((val) => /[a-z]/.test(val), 'Password must include at least one lowercase letter.')
    .refine((val) => /[0-9]/.test(val), 'Password must include at least one number.')
    .refine(
      (val) => /[^A-Za-z0-9]/.test(val),
      'Password must include at least one special character.'
    ),
});

export function validateAdminInput({ email, password }) {
  const parsed = bootstrapSchema.safeParse({ email, password });
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    throw new Error(firstIssue?.message || 'Invalid admin credentials.');
  }
  return parsed.data;
}

export async function createInitialAdmin({
  email,
  password,
  AdminModel = Admin,
  hashFn = (plain) => bcrypt.hash(plain, BCRYPT_ROUNDS),
}) {
  const validated = validateAdminInput({ email, password });

  const existing = await AdminModel.exists({});
  if (existing) {
    throw new Error(
      'An admin account already exists. Refusing to create another admin or overwrite existing credentials.'
    );
  }

  const passwordHash = await hashFn(validated.password);
  const created = await AdminModel.create({
    email: validated.email,
    passwordHash,
  });

  return {
    id: created._id,
    email: created.email,
  };
}

async function promptVisible(label) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  try {
    return await rl.question(label);
  } finally {
    rl.close();
  }
}

function promptHidden(label) {
  return new Promise((resolve, reject) => {
    if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== 'function') {
      reject(new Error('Hidden password prompt requires an interactive TTY terminal.'));
      return;
    }

    process.stdout.write(label);
    const wasRaw = process.stdin.isRaw;
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.setEncoding('utf8');

    let value = '';

    const cleanup = () => {
      process.stdin.removeListener('data', onData);
      process.stdin.setRawMode(Boolean(wasRaw));
      process.stdin.pause();
    };

    const onData = (chunk) => {
      for (const ch of chunk) {
        if (ch === '\u0003') {
          cleanup();
          process.stdout.write('\n');
          reject(new Error('Admin bootstrap cancelled by user.'));
          return;
        }
        if (ch === '\r' || ch === '\n') {
          cleanup();
          process.stdout.write('\n');
          resolve(value);
          return;
        }
        if (ch === '\u007f' || ch === '\b') {
          if (value.length > 0) {
            value = value.slice(0, -1);
          }
          continue;
        }
        value += ch;
      }
    };

    process.stdin.on('data', onData);
  });
}

async function resolveCredentials() {
  let email = process.env.ADMIN_EMAIL;
  let password = process.env.ADMIN_PASSWORD;

  if (email && password) {
    return { email, password };
  }

  if (!process.stdin.isTTY) {
    throw new Error(
      'ADMIN_EMAIL and ADMIN_PASSWORD environment variables are required when running non-interactively.'
    );
  }

  if (!email) {
    email = await promptVisible('Admin email: ');
  }

  if (!password) {
    password = await promptHidden('Admin password (hidden): ');
    const confirm = await promptHidden('Confirm admin password (hidden): ');
    if (password !== confirm) {
      throw new Error('Passwords do not match.');
    }
  }

  return { email, password };
}

async function runCli() {
  try {
    const conn = await connectDB(env.MONGODB_URI);
    if (!conn) {
      throw new Error('MONGODB_URI must be configured in server/.env before running admin:create.');
    }

    const credentials = await resolveCredentials();
    const created = await createInitialAdmin(credentials);
    console.log(`Admin bootstrap complete. Created initial admin account: ${created.email}`);
  } catch (err) {
    console.error('Admin bootstrap failed:', sanitizeMongoErrorMessage(err?.message || 'Unknown error'));
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}

const isDirectExecution =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectExecution) {
  runCli();
}
