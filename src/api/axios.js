import axios from 'axios';

const api = axios.create({
  // Dev:  Vite proxy sends /api → localhost:5000  (VITE_API_URL not set)
  // Prod: VITE_API_URL = https://your-app.railway.app
  baseURL: import.meta.env.VITE_API_URL
    ? `${import.meta.env.VITE_API_URL}/api`
    : '/api',
  withCredentials: true,
});

api.interceptors.response.use(
  (res) => res,
  (error) => Promise.reject(error)
);

export default api;