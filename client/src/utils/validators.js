const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[0-9]{10,14}$/;

export function normalizeMobileNumber(value) {
  return typeof value === 'string' ? value.replace(/[\s\-()]/g, '').trim() : '';
}

export function validateContact({ name, email, phone, message }) {
  const errors = {};
  const n = name.trim();
  if (!n) errors.name = 'Please enter your name.';
  else if (n.length < 2) errors.name = 'Name must be at least 2 characters.';

  if (!email.trim()) errors.email = 'Please enter your email address.';
  else if (!EMAIL_RE.test(email.trim())) errors.email = 'Please enter a valid email address.';

  const digits = normalizeMobileNumber(phone);
  if (!digits) errors.phone = 'Please enter your phone number.';
  else if (!PHONE_RE.test(digits)) errors.phone = 'Enter a valid phone number (10 to 14 digits).';

  const m = message.trim();
  if (!m) errors.message = 'Please write a message.';
  else if (m.length < 10) errors.message = 'Message must be at least 10 characters.';
  else if (m.length > 1000) errors.message = 'Message must be 1000 characters or fewer.';

  return errors;
}
