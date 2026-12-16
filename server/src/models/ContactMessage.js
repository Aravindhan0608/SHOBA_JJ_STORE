import mongoose from 'mongoose';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[0-9]{10,14}$/;

const contactMessageSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please enter your name.'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters.'],
      maxlength: [100, 'Name must be 100 characters or fewer.'],
    },
    email: {
      type: String,
      required: [true, 'Please enter your email address.'],
      trim: true,
      lowercase: true,
      match: [EMAIL_RE, 'Please enter a valid email address.'],
    },
    phone: {
      type: String,
      required: [true, 'Please enter your phone number.'],
      trim: true,
      set: (v) => (typeof v === 'string' ? v.replace(/[\s\-()]/g, '').trim() : v),
      match: [PHONE_RE, 'Enter a valid phone number (10 to 14 digits).'],
    },
    message: {
      type: String,
      required: [true, 'Please write a message.'],
      trim: true,
      minlength: [10, 'Message must be at least 10 characters.'],
      maxlength: [1000, 'Message must be 1000 characters or fewer.'],
    },
  },
  { timestamps: true }
);

contactMessageSchema.index({ createdAt: -1 });

export const ContactMessage = mongoose.model('ContactMessage', contactMessageSchema);
