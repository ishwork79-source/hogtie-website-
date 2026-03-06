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

// Product APIs - Note: We're returning res.data directly
export const fetchProducts = async () => {
  const res = await API.get('/products');
  return res.data; // Return the data object, not the whole response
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

// Admin APIs
export const fetchAdminStats = async () => {
  const res = await API.get('/admin/stats');
  return res.data;
};

export default API;

// Cart APIs
export const fetchCart = () => API.get('/cart');
export const addToCart = (productId, quantity) => API.post('/cart/add', { productId, quantity });
export const updateCartItem = (productId, quantity) => API.put(`/cart/update/${productId}`, { quantity });
export const removeFromCart = (productId) => API.delete(`/cart/remove/${productId}`);
export const clearCart = () => API.delete('/cart/clear');
export const mergeCart = (guestItems) => API.post('/cart/merge', { guestItems });