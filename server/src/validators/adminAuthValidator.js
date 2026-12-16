import { z } from 'zod';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const adminLoginSchema = z.strictObject({
  email: z
    .string({ error: 'Email is required.' })
    .trim()
    .toLowerCase()
    .regex(EMAIL_RE, 'Please provide a valid email address.'),
  password: z
    .string({ error: 'Password is required.' })
    .min(1, 'Password is required.')
    .max(200, 'Password is too long.'),
});
