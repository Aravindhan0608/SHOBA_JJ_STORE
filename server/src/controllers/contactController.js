import { ContactMessage } from '../models/ContactMessage.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const createContactMessage = asyncHandler(async (req, res) => {
  const { name, email, phone, message } = req.validated.body;

  await ContactMessage.create({ name, email, phone, message });

  return res.status(201).json({
    success: true,
    message: 'Your message has been received. We will reply as soon as we can.',
  });
});
