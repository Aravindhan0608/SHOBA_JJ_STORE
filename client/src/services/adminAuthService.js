import api from './api';

// Authenticates the store admin via HttpOnly cookie; never stores tokens in Web Storage.
export async function loginAdmin({ email, password }) {
  const { data } = await api.post('/admin/login', { email, password });
  return data;
}

// Verifies the active HttpOnly cookie session with the backend.
export async function fetchCurrentAdmin() {
  const { data } = await api.get('/admin/me');
  return data;
}

// Clears the backend HttpOnly cookie session.
export async function logoutAdmin() {
  const { data } = await api.post('/admin/logout');
  return data;
}
