import axios from 'axios';
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });
api.interceptors.request.use(config => { const token = sessionStorage.getItem('smarttrack_token'); if(token) config.headers.Authorization = `Bearer ${token}`; return config; });
export const errorMessage = e => e.response?.data?.message || e.message || 'Request failed';
export default api;
