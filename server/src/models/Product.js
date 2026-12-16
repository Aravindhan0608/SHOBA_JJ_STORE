import mongoose from 'mongoose';
import { PRODUCT_CATEGORIES } from '../constants/store.js';

const variantSchema = new mongoose.Schema(
  {
    weight: {
      type: String,
      required: [true, 'Variant weight is required.'],
      trim: true,
      maxlength: [30, 'Variant weight must be 30 characters or fewer.'],
    },
    price: {
      type: Number,
      required: [true, 'Variant price is required.'],
      validate: {
        validator: (v) => typeof v === 'number' && Number.isFinite(v) && v > 0,
        message: 'Variant price must be a finite number greater than 0.',
      },
    },
    stock: {
      type: Number,
      required: [true, 'Variant stock quantity is required.'],
      validate: {
        validator: (v) => typeof v === 'number' && Number.isInteger(v) && v >= 0,
        message: 'Variant stock quantity must be a non-negative integer.',
      },
    },
  },
  { _id: false }
);

const inventoryLedgerEntrySchema = new mongoose.Schema(
  {
    opId: {
      type: String,
      required: true,
      trim: true,
    },
    orderId: {
      type: String,
      required: true,
      trim: true,
    },
    idemKeyHash: {
      type: String,
      trim: true,
      default: '',
    },
    requestHash: {
      type: String,
      trim: true,
      default: '',
    },
    type: {
      type: String,
      enum: ['deduct', 'restore', 'abort'],
      required: true,
    },
    weight: {
      type: String,
      required: true,
      trim: true,
    },
    qty: {
      type: Number,
      required: true,
      min: 1,
    },
    retireAfter: {
      type: Date,
      default: null,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required.'],
      trim: true,
      minlength: [2, 'Product name must be at least 2 characters.'],
      maxlength: [120, 'Product name must be 120 characters or fewer.'],
    },
    slug: {
      type: String,
      required: [true, 'Product slug is required.'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        'Product slug must contain only lowercase letters, numbers, and hyphens.',
      ],
    },
    description: {
      type: String,
      required: [true, 'Product description is required.'],
      trim: true,
      minlength: [10, 'Product description must be at least 10 characters.'],
      maxlength: [2000, 'Product description must be 2000 characters or fewer.'],
    },
    category: {
      type: String,
      required: [true, 'Product category is required.'],
      enum: {
        values: PRODUCT_CATEGORIES,
        message: 'Category must be one of the supported store categories.',
      },
    },
    images: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) =>
          Array.isArray(arr) &&
          arr.every((url) => {
            if (typeof url !== 'string') return false;
            const trimmed = url.trim();
            if (!trimmed || /\s/.test(trimmed)) return false;
            try {
              const parsed = new URL(trimmed);
              return parsed.protocol === 'https:' || parsed.protocol === 'http:';
            } catch {
              return false;
            }
          }),
        message: 'Each product image must be a valid http or https URL.',
      },
    },
    variants: {
      type: [variantSchema],
      required: [true, 'At least one weight variant is required.'],
      validate: [
        {
          validator: (arr) => Array.isArray(arr) && arr.length > 0,
          message: 'Product must have at least one weight variant.',
        },
        {
          validator: (arr) => {
            if (!Array.isArray(arr)) return false;
            const seen = new Set();
            for (const variant of arr) {
              const normalized = typeof variant?.weight === 'string' ? variant.weight.trim().toLowerCase() : '';
              if (!normalized) continue;
              if (seen.has(normalized)) return false;
              seen.add(normalized);
            }
            return true;
          },
          message: 'Duplicate weight variants are not allowed on the same product.',
        },
      ],
    },
    featured: {
      type: Boolean,
      default: false,
    },
    rating: {
      type: Number,
      default: 0,
      min: [0, 'Rating cannot be less than 0.'],
      max: [5, 'Rating cannot exceed 5.'],
    },
    reviews: {
      type: Number,
      default: 0,
      validate: {
        validator: (v) => typeof v === 'number' && Number.isInteger(v) && v >= 0,
        message: 'Reviews count must be a non-negative integer.',
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    // Bounded internal ledger updated atomically in the same write as stock mutations.
    inventoryLedger: {
      type: [inventoryLedgerEntrySchema],
      default: [],
      select: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Compatibility helper for frontend ProductCard (reads product.image as primary image).
productSchema.virtual('image').get(function () {
  return this.images?.[0] || '';
});

productSchema.index({ category: 1, isActive: 1 });
productSchema.index({ featured: 1, isActive: 1 });

export const Product = mongoose.model('Product', productSchema);
