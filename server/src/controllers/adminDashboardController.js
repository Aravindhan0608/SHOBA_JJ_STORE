import mongoose from 'mongoose';
import { Product } from '../models/Product.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const LOW_STOCK_THRESHOLD = 5;

export const getDashboardStats = asyncHandler(async (_req, res) => {
  const [totalProducts, lowStockProducts] = await Promise.all([
    Product.countDocuments({}),
    Product.countDocuments({
      variants: mongoose.trusted({
        $elemMatch: {
          stock: { $type: 'number', $gte: 0, $lte: LOW_STOCK_THRESHOLD },
        },
      }),
    }),
  ]);

  return res.status(200).json({
    success: true,
    stats: {
      totalProducts,
      lowStockProducts,
    },
    lowStockThreshold: LOW_STOCK_THRESHOLD,
  });
});
