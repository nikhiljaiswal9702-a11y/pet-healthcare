import axios from 'axios';

export const TOKEN_KEY = 'pawcare_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api'),
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const url = err.config?.url || '';
    if (err.response?.status === 401 && !url.startsWith('/auth/login') && !url.includes('/users/password')) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event('auth:logout'));
    }
    return Promise.reject(err);
  }
);

export const authApi = {
  register: (d) => api.post('/auth/register', d),
  login: (d) => api.post('/auth/login', d),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  forgot: (email) => api.post('/auth/forgot-password', { email }),
  reset: (token, password) => api.post(`/auth/reset-password/${token}`, { password }),
};
export const petsApi = {
  list: () => api.get('/pets'),
  get: (id) => api.get(`/pets/${id}`),
  create: (fd) => api.post('/pets', fd),
  update: (id, fd) => api.put(`/pets/${id}`, fd),
  remove: (id) => api.delete(`/pets/${id}`),
};
export const vetApi = {
  list: () => api.get('/veterinarians'),
  slots: (id, date, exclude) => api.get(`/veterinarians/${id}/slots`, { params: { date, exclude } }),
};
export const apptApi = {
  list: (params) => api.get('/appointments', { params }),
  get: (id) => api.get(`/appointments/${id}`),
  create: (d) => api.post('/appointments', d),
  update: (id, d) => api.put(`/appointments/${id}`, d),
  cancel: (id, reason) => api.delete(`/appointments/${id}`, { params: { reason } }),
};
export const rxApi = { list: (params) => api.get('/prescriptions', { params }), get: (id) => api.get(`/prescriptions/${id}`) };
export const recordApi = {
  list: (params) => api.get('/medical-records', { params }),
  upload: (fd) => api.post('/medical-records', fd),
  remove: (id) => api.delete(`/medical-records/${id}`),
};
export const notifApi = {
  list: (params) => api.get('/notifications', { params }),
  read: (id) => api.put(`/notifications/${id}/read`),
  readAll: () => api.put('/notifications/read-all'),
  remove: (id) => api.delete(`/notifications/${id}`),
};
export const userApi = {
  profile: () => api.get('/users/profile'),
  update: (fd) => api.put('/users/profile', fd),
  password: (d) => api.put('/users/password', d),
};
export const dashApi = { overview: () => api.get('/dashboard') };

export const aiApi = {
  chat: (body) => api.post('/ai/chat', body),
  models: () => api.get('/ai/chat/models'),
  refresh: () => api.post('/ai/chat/refresh'),
};

export default api;
