import axios from 'axios';

// Determine if we're in production (via domain) or development (localhost)
const isProduction = !window.location.hostname.includes('localhost') && window.location.hostname !== '127.0.0.1';
const baseURL = isProduction 
  ? (import.meta.env.VITE_API_URL_PROD || 'https://omnyxglobal.com/api')
  : (import.meta.env.VITE_API_URL || 'http://localhost:3002/api');

const api = axios.create({ baseURL });
api.interceptors.request.use(c => {
  const t = localStorage.getItem('omnyx_admin_token');
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});
export const errMsg = e => e?.response?.data?.message || e.message || 'Something went wrong';
export default api;
