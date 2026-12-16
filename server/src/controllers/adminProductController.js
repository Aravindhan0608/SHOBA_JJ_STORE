import mongoose from 'mongoose';
import { Product } from '../models/Product.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const SORT_MAP = {
  featured: { featured: -1, createdAt: -1 },
  'price-asc': { 'variants.price': 1, createdAt: -1 },
  'price-desc': { 'variants.price': -1, createdAt: -1 },
  rating: { rating: -1, reviews: -1, createdAt: -1 },
  name: { name: 1 },
};

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildIdentifierFilter(identifier) {
  return mongoose.Types.ObjectId.isValid(identifier)
    ? { _id: identifier }
    : { slug: identifier.toLowerCase() };
}

export const createAdminProduct = asyncHandler(async (req, res) => {
  const payload = req.validated.body;

  const existing = await Product.exists({ slug: payload.slug });
  if (existing) {
    throw new AppError('A product with this slug already exists.', 409);
  }

  const product = await Product.create(payload);

  return res.status(201).json({
    success: true,
    product,
  });
});

export const listAdminProducts = asyncHandler(async (req, res) => {
  const { category, search, status, sort, page, limit } = req.validated.query;

  const filter = {};
  if (category !== 'all') {
    filter.category = category;
  }
  if (status === 'active') {
    filter.isActive = true;
  } else if (status === 'inactive') {
    filter.isActive = false;
  }
  if (search) {
    filter.name = new RegExp(escapeRegex(search), 'i');
  }

  const skip = (page - 1) * limit;
  const sortOrder = SORT_MAP[sort] || SORT_MAP.featured;

  const [products, total] = await Promise.all([
    Product.find(filter).select('-__v').sort(sortOrder).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ]);

  return res.status(200).json({
    success: true,
    products,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

export const getAdminProduct = asyncHandler(async (req, res) => {
  const { identifier } = req.validated.params;

  const product = await Product.findOne(buildIdentifierFilter(identifier)).select('-__v');
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  return res.status(200).json({
    success: true,
    product,
  });
});

export const updateAdminProduct = asyncHandler(async (req, res) => {
  const { identifier } = req.validated.params;
  const payload = req.validated.body;

  const product = await Product.findOne(buildIdentifierFilter(identifier)).select('-__v');
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  if (payload.slug && payload.slug !== product.slug) {
    const slugExists = await Product.exists({
      slug: payload.slug,
      _id: mongoose.trusted({ $ne: product._id }),
    });
    if (slugExists) {
      throw new AppError('A product with this slug already exists.', 409);
    }
  }

  Object.assign(product, payload);
  await product.save();

  return res.status(200).json({
    success: true,
    product,
  });
});

export const updateAdminProductStatus = asyncHandler(async (req, res) => {
  const { identifier } = req.validated.params;
  const { isActive } = req.validated.body;

  const product = await Product.findOne(buildIdentifierFilter(identifier)).select('-__v');
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  product.isActive = isActive;
  await product.save();

  return res.status(200).json({
    success: true,
    product,
  });
});

export const deleteAdminProduct = asyncHandler(async (req, res) => {
  const { identifier } = req.validated.params;

  const product = await Product.findOne(buildIdentifierFilter(identifier));
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  await product.deleteOne();

  return res.status(200).json({
    success: true,
    message: 'Product deleted successfully.',
  });
});
