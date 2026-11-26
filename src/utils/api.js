import axios from 'axios';

// Use environment variable for API URL
// VITE_ variables are substituted at build time by Vite
const baseURL = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_URL_PROD || 'http://localhost:3002/api';

const api = axios.create({ baseURL });

api.interceptors.request.use(c => {
  const t = localStorage.getItem('omnyx_admin_token');
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});

export const errMsg = e => e?.response?.data?.message || e.message || 'Something went wrong';
export default api;
