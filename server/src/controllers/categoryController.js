import { CATEGORY_DETAILS } from '../constants/store.js';

export function getCategories(_req, res) {
  return res.status(200).json({
    success: true,
    categories: CATEGORY_DETAILS,
  });
}
