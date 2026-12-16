import api from './api';

// Fetches paginated admin products (including inactive) using the authenticated session cookie.
export async function listAdminProducts(params = {}, signal) {
  const {
    search = '',
    category = 'all',
    status = 'all',
    sort = 'featured',
    page = 1,
    limit = 10,
  } = params;

  const query = {
    category,
    status,
    sort,
    page,
    limit,
  };

  const trimmedSearch = typeof search === 'string' ? search.trim() : '';
  if (trimmedSearch) {
    query.search = trimmedSearch;
  }

  const { data } = await api.get('/admin/products', {
    params: query,
    signal,
  });
  return data;
}

// Creates a new product via POST /api/admin/products using the authenticated session cookie.
export async function createAdminProduct(payload) {
  const { data } = await api.post('/admin/products', payload);
  return data;
}

// Fetches a single product by MongoDB ID or slug via GET /api/admin/products/:identifier.
export async function getAdminProduct(identifier, signal) {
  const { data } = await api.get(`/admin/products/${encodeURIComponent(identifier)}`, { signal });
  return data;
}

// Updates an existing product via PUT /api/admin/products/:identifier.
export async function updateAdminProduct(identifier, payload) {
  const { data } = await api.put(`/admin/products/${encodeURIComponent(identifier)}`, payload);
  return data;
}

// Permanently deletes an unlinked product via DELETE /api/admin/products/:identifier.
export async function deleteAdminProduct(identifier) {
  const { data } = await api.delete(`/admin/products/${encodeURIComponent(identifier)}`);
  return data;
}

// Updates only active/inactive status via PATCH /api/admin/products/:identifier/status.
export async function updateAdminProductStatus(identifier, isActive) {
  const { data } = await api.patch(`/admin/products/${encodeURIComponent(identifier)}/status`, {
    isActive,
  });
  return data;
}
