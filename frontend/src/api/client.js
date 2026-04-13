import axios from 'axios';

const baseURL =
  import.meta.env.VITE_API_URL || `http://${window.location.hostname}:5000/api`;

const TOKEN_KEY = 'restorent-auth-token';

const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// --- Products ---
export async function getProducts() {
  const { data } = await api.get('/products');
  return data;
}

export async function createProduct(payload) {
  const { data } = await api.post('/products', payload);
  return data;
}

export async function updateProduct(id, payload) {
  const { data } = await api.patch(`/products/${id}`, payload);
  return data;
}

export async function deleteProduct(id) {
  const { data } = await api.delete(`/products/${id}`);
  return data;
}

// --- Orders ---
export async function createOrder(payload) {
  const { data } = await api.post('/orders', payload);
  return data;
}

export async function getOrders() {
  const { data } = await api.get('/orders');
  return data;
}

export async function updateOrderStatus(id, status) {
  const { data } = await api.patch(`/orders/${id}`, { status });
  return data;
}

// --- Auth ---
export async function loginStaff(username, password) {
  const { data } = await api.post('/auth/login', { username, password });
  return data;
}

// --- QR Codes ---
export async function getBulkQR(count) {
  const { data } = await api.get(`/qr?count=${count}`);
  return data;
}

export async function getSingleQR(tableNumber) {
  const { data } = await api.get(`/qr/${tableNumber}`);
  return data;
}

// --- Payments ---
export async function createPaymentOrder({ items, couponCode }) {
  const { data } = await api.post('/payments/create-order', {
    items,
    couponCode: couponCode || null,
  });
  return data;
}

export async function verifyPayment(payload) {
  const { data } = await api.post('/payments/verify', payload);
  return data;
}

// --- Coupons ---
export async function validateCoupon(code, orderAmount) {
  const { data } = await api.post('/coupons/validate', { code, orderAmount });
  return data;
}

export async function useCoupon(code) {
  const { data } = await api.patch(`/coupons/${code}/use`);
  return data;
}

// --- Order Tracking (public) ---
export async function trackOrders(orderIds) {
  const { data } = await api.post('/orders/track', { orderIds });
  return data;
}

export default api;
