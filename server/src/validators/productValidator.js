import { z } from 'zod';
import { PRODUCT_CATEGORIES } from '../constants/store.js';

const SORT_VALUES = ['featured', 'price-asc', 'price-desc', 'rating', 'name'];
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const OBJECT_ID_RE = /^[a-fA-F0-9]{24}$/;

const emptyToUndefined = (value) => (value === '' ? undefined : value);

export function isSafeHttpUrl(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed || /\s/.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const variantSchema = z.strictObject({
  weight: z
    .string({ error: 'Variant weight is required.' })
    .trim()
    .min(1, 'Variant weight is required.')
    .max(30, 'Variant weight must be 30 characters or fewer.'),
  price: z
    .number({ error: 'Variant price must be a number.' })
    .finite('Variant price must be finite.')
    .gt(0, 'Variant price must be greater than 0.'),
  stock: z
    .number({ error: 'Variant stock must be a number.' })
    .int('Variant stock must be a whole integer.')
    .min(0, 'Variant stock cannot be negative.'),
});

const variantsArraySchema = z
  .array(variantSchema, { error: 'Product variants are required.' })
  .min(1, 'Product must have at least one weight variant.')
  .refine((variants) => {
    const seen = new Set();
    for (const v of variants) {
      const key = v.weight.trim().toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
    }
    return true;
  }, 'Duplicate weight variants are not allowed on the same product.');

const safeImageUrlSchema = z
  .string({ error: 'Image URL must be a string.' })
  .trim()
  .refine(isSafeHttpUrl, 'Each product image must be a valid http or https URL.');

const sharedPaginationFields = {
  category: z.preprocess(
    emptyToUndefined,
    z.enum(['all', ...PRODUCT_CATEGORIES], {
      error: 'Invalid category filter.',
    }).default('all')
  ),
  search: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(100, 'Search query must be 100 characters or fewer.').default('')
  ),
  sort: z.preprocess(
    emptyToUndefined,
    z.enum(SORT_VALUES, {
      error: 'Invalid sort option.',
    }).default('featured')
  ),
  page: z.preprocess(
    emptyToUndefined,
    z.coerce
      .number({ error: 'Page must be a valid number.' })
      .int('Page must be a whole number.')
      .min(1, 'Page must be at least 1.')
      .max(1000, 'Page number is out of range.')
      .default(1)
  ),
  limit: z.preprocess(
    emptyToUndefined,
    z.coerce
      .number({ error: 'Limit must be a valid number.' })
      .int('Limit must be a whole number.')
      .min(1, 'Limit must be at least 1.')
      .max(50, 'Limit cannot exceed 50.')
      .default(20)
  ),
};

export const productQuerySchema = z.strictObject(sharedPaginationFields);

export const adminProductQuerySchema = z.strictObject({
  ...sharedPaginationFields,
  status: z.preprocess(
    emptyToUndefined,
    z.enum(['all', 'active', 'inactive'], {
      error: 'Invalid status filter.',
    }).default('all')
  ),
});

export const productSlugParamSchema = z.strictObject({
  slug: z
    .string({ error: 'Product slug is required.' })
    .trim()
    .regex(SLUG_RE, 'Invalid product slug format.'),
});

export const productIdentifierParamSchema = z.strictObject({
  identifier: z
    .string({ error: 'Product identifier is required.' })
    .trim()
    .refine(
      (val) => OBJECT_ID_RE.test(val) || SLUG_RE.test(val),
      'Identifier must be a valid product ID or slug.'
    ),
});

const productBaseFields = {
  name: z
    .string({ error: 'Product name is required.' })
    .trim()
    .min(2, 'Product name must be at least 2 characters.')
    .max(120, 'Product name must be 120 characters or fewer.'),
  slug: z
    .string({ error: 'Product slug is required.' })
    .trim()
    .toLowerCase()
    .regex(SLUG_RE, 'Product slug must contain only lowercase letters, numbers, and hyphens.'),
  description: z
    .string({ error: 'Product description is required.' })
    .trim()
    .min(10, 'Product description must be at least 10 characters.')
    .max(2000, 'Product description must be 2000 characters or fewer.'),
  category: z.enum(PRODUCT_CATEGORIES, {
    error: 'Category must be one of the supported store categories.',
  }),
  images: z.array(safeImageUrlSchema).max(10, 'Maximum 10 product images allowed.'),
  variants: variantsArraySchema,
  featured: z.boolean(),
  rating: z.number().finite().min(0, 'Rating cannot be less than 0.').max(5, 'Rating cannot exceed 5.'),
  reviews: z.number().int('Reviews count must be an integer.').min(0, 'Reviews count cannot be negative.'),
  isActive: z.boolean(),
};

export const createProductSchema = z.strictObject({
  ...productBaseFields,
  images: productBaseFields.images.default([]),
  featured: productBaseFields.featured.default(false),
  rating: productBaseFields.rating.default(0),
  reviews: productBaseFields.reviews.default(0),
  isActive: productBaseFields.isActive.default(true),
});

export const updateProductSchema = z
  .strictObject({
    name: productBaseFields.name.optional(),
    slug: productBaseFields.slug.optional(),
    description: productBaseFields.description.optional(),
    category: productBaseFields.category.optional(),
    images: productBaseFields.images.optional(),
    variants: productBaseFields.variants.optional(),
    featured: productBaseFields.featured.optional(),
    rating: productBaseFields.rating.optional(),
    reviews: productBaseFields.reviews.optional(),
    isActive: productBaseFields.isActive.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, 'At least one field must be provided to update.');

export const productStatusSchema = z.strictObject({
  isActive: z.boolean({ error: 'isActive must be a boolean.' }),
});
