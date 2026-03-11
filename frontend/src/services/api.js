import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
});

// Add token to requests if available
API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token');
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

// ========== PRODUCT APIs ==========
export const fetchProducts = async () => {
  const res = await API.get('/products');
  return res.data;
};

export const fetchProduct = async (id) => {
  const res = await API.get(`/products/${id}`);
  return res.data;
};

export const createProduct = async (productData) => {
  const res = await API.post('/products', productData);
  return res.data;
};

export const updateProduct = async (id, productData) => {
  const res = await API.put(`/products/${id}`, productData);
  return res.data;
};

export const deleteProduct = async (id) => {
  const res = await API.delete(`/products/${id}`);
  return res.data;
};

// ========== ADMIN APIs ==========
export const fetchAdminStats = async () => {
  const res = await API.get('/admin/stats');
  return res.data;
};

// ========== CART APIs - FIXED to return res.data ==========
export const fetchCart = async () => {
  const res = await API.get('/cart');
  return res.data;
};

export const addToCart = async (productId, quantity) => {
  const res = await API.post('/cart/add', { productId, quantity });
  return res.data;
};

export const updateCartItem = async (productId, quantity) => {
  const res = await API.put(`/cart/update/${productId}`, { quantity });
  return res.data;
};

export const removeFromCart = async (productId) => {
  const res = await API.delete(`/cart/remove/${productId}`);
  return res.data;
};

export const clearCart = async () => {
  const res = await API.delete('/cart/clear');
  return res.data;
};

export const mergeCart = async (guestItems) => {
  const res = await API.post('/cart/merge', { guestItems });
  return res.data;
};

export default API;