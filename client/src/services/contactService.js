import api from './api';

// Resolves only when the server confirms the message was stored. Rejects otherwise.
export async function sendContactMessage(values) {
  const { data } = await api.post('/contact', values);
  return data;
}
