import axios from 'axios';

// Base URL comes from client/.env (see .env.example). Never put secrets in VITE_ variables.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  withCredentials: true,
});

export default api;
