import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

api.interceptors.request.use((config) => {
  const saved = localStorage.getItem('quickdine_user');
  if (saved) config.headers.Authorization = `Bearer ${JSON.parse(saved).token}`;
  return config;
});

export const errMsg = (err) => err.response?.data?.message || err.message || 'Something went wrong';

export default api;
