import axios from 'axios';

export const API_URL = (process.env.REACT_APP_API_URL || 'http://localhost:5000').replace(/\/$/, '');
const TOKEN_KEY = 'ie_token';

export const tokenStore = {
  get: () => { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } },
  set: (t) => { try { localStorage.setItem(TOKEN_KEY, t); } catch { /* storage unavailable */ } },
  clear: () => { try { localStorage.removeItem(TOKEN_KEY); } catch { /* storage unavailable */ } },
};

export const api = axios.create({ baseURL: `${API_URL}/api`, timeout: 20000 });

api.interceptors.request.use((cfg) => {
  const t = tokenStore.get();
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401 && tokenStore.get()) window.dispatchEvent(new Event('auth:expired'));
    return Promise.reject(err);
  }
);

/** Uploaded images are stored as relative API paths – make them absolute. */
export const assetUrl = (u) => (!u ? '' : u.startsWith('/') ? `${API_URL}${u}` : u);
export const errorMessage = (e) => e?.response?.data?.message || (e?.request ? 'Cannot reach the server. Please check your connection and try again.' : e?.message || 'Something went wrong');
export const fieldErrors = (e) => e?.response?.data?.errors || {};

export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

export async function uploadImage(file) {
  const fd = new FormData();
  fd.append('image', file);
  const { data } = await api.post('/uploads', fd);
  return data.url;
}
