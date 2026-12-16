import api from './api';

// Fetches aggregate admin dashboard counts via the authenticated session cookie.
export async function fetchDashboardStats(signal) {
  const { data } = await api.get('/admin/dashboard/stats', { signal });
  return data;
}
