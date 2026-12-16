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

export const getProducts = asyncHandler(async (req, res) => {
  const { category, search, sort, page, limit } = req.validated.query;

  const filter = { isActive: true };
  if (category !== 'all') {
    filter.category = category;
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

export const getProductBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.validated.params;

  const product = await Product.findOne({ slug, isActive: true }).select('-__v');
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  return res.status(200).json({
    success: true,
    product,
  });
});
