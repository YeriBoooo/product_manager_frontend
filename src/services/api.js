import axios from 'axios';
import useAuthStore from '../stores/authStore';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// ── Request interceptor: agrega el access token a cada request ────────────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ── Response interceptor: si el token expiró, pide uno nuevo automático ──
let isRefreshing = false;
let failedQueue  = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;

    // Si el error es 401 y no es el endpoint de refresh ni de login
    if (
      error.response?.status === 401 &&
      !original._retry &&
      !original.url?.includes('/auth/refresh') &&
      !original.url?.includes('/auth/login')
    ) {
      if (isRefreshing) {
        // Si ya hay un refresh en curso, encola esta request
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(token => {
          original.headers.Authorization = `Bearer ${token}`;
          return api(original);
        }).catch(err => Promise.reject(err));
      }

      original._retry  = true;
      isRefreshing     = true;

      const refreshToken = localStorage.getItem('refreshToken');

      if (!refreshToken) {
        // No hay refresh token — cerrar sesión
        useAuthStore.getState().logout();
        window.location.href = '/login';
        return Promise.reject(error);
      }

      try {
        const { data } = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken });
        const newToken = data.accessToken;

        // Guarda el nuevo access token
        useAuthStore.getState().setToken(newToken);

        processQueue(null, newToken);
        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      } catch (refreshError) {
        processQueue(refreshError, null);
        useAuthStore.getState().logout();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// Products API
export const getProducts       = (params) => api.get('/products', { params });
export const getProduct        = (id)      => api.get(`/products/${id}`);
export const createProduct     = (data)    => api.post('/products', data);
export const updateProduct     = (id, data)=> api.put(`/products/${id}`, data);
export const deleteProduct     = (id)      => api.delete(`/products/${id}`);
export const getDashboardStats = ()        => api.get('/dashboard/stats');
export const getCategories     = ()        => api.get('/categories');

// Reports API
export const generateOperationalReport = (category = 'all') =>
  api.post('/reports/operational', { category }, { responseType: 'blob' });
export const generateManagementReport = () =>
  api.post('/reports/management', {}, { responseType: 'blob' });

// Auth API
export const loginUser    = (data) => api.post('/auth/login', data);
export const registerUser = (data) => api.post('/auth/register', data);
export const getMe        = ()     => api.get('/auth/me');
export const logoutUser   = ()     => api.post('/auth/logout', {
  refreshToken: localStorage.getItem('refreshToken')
});

// Cart API
export const getCart        = ()     => api.get('/cart');
export const addCartItem    = (data) => api.post('/cart/items', data);
export const removeCartItem = (id)   => api.delete(`/cart/items/${id}`);
export const checkoutCart   = ()     => api.post('/cart/checkout');

// Orders API — Cliente
export const getMyOrders    = ()   => api.get('/orders/my');
export const getMyOrderById = (id) => api.get(`/orders/my/${id}`);
export const cancelMyOrder  = (id) => api.patch(`/orders/my/${id}/cancel`);

// Orders API — Admin/Vendedor
export const getAllOrders      = (params)         => api.get('/orders', { params });
export const getOrderById      = (id)             => api.get(`/orders/${id}`);
export const updateOrderStatus = (id, estado)     => api.patch(`/orders/${id}/estado`, { estado });

// Clients API — Admin
export const getClients   = (params) => api.get('/clients', { params });
export const getClientById = (id)    => api.get(`/clients/${id}`);

export default api;