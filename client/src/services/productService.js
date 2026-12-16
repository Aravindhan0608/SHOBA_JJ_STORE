import api from './api';

// Fetches active public storefront products via GET /api/products using the shared Axios client.
export async function listPublicProducts(params = {}, signal) {
  const {
    category = 'all',
    search = '',
    sort = 'featured',
    page = 1,
    limit = 20,
  } = params;

  const query = {
    category,
    sort,
    page,
    limit,
  };

  const trimmedSearch = typeof search === 'string' ? search.trim() : '';
  if (trimmedSearch) {
    query.search = trimmedSearch;
  }

  const { data } = await api.get('/products', {
    params: query,
    signal,
  });

  if (!data?.success || !Array.isArray(data.products)) {
    throw new Error('Unexpected response while loading products.');
  }

  const pagination = data.pagination || {
    page,
    limit,
    total: data.products.length,
    totalPages: data.products.length > 0 ? 1 : 0,
  };

  return {
    success: true,
    products: data.products,
    pagination,
  };
}
