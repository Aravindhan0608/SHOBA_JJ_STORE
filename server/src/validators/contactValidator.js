import { z } from 'zod';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[0-9]{10,14}$/;

export const contactBodySchema = z.strictObject({
  name: z
    .string({ error: 'Please enter your name.' })
    .trim()
    .min(2, 'Name must be at least 2 characters.')
    .max(100, 'Name must be 100 characters or fewer.'),
  email: z
    .string({ error: 'Please enter your email address.' })
    .trim()
    .toLowerCase()
    .regex(EMAIL_RE, 'Please enter a valid email address.'),
  phone: z
    .string({ error: 'Please enter your phone number.' })
    .transform((val) => val.replace(/[\s\-()]/g, '').trim())
    .refine((val) => val.length > 0, 'Please enter your phone number.')
    .refine((val) => PHONE_RE.test(val), 'Enter a valid phone number (10 to 14 digits).'),
  message: z
    .string({ error: 'Please write a message.' })
    .trim()
    .min(10, 'Message must be at least 10 characters.')
    .max(1000, 'Message must be 1000 characters or fewer.'),
});
