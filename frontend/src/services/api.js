import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
});

// Add token to requests if available - FOR USER ONLY
API.interceptors.request.use((req) => {
  // Skip adding token for public routes
  if (req.url.includes('/products') || req.url.includes('/categories') || req.url.includes('/filters')) {
    return req;
  }
  
  const token = localStorage.getItem('token');
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

// ========== PRODUCT APIs (PUBLIC) ==========
export const fetchProducts = async () => {
  const res = await API.get('/products');
  return res.data;
};

export const fetchProduct = async (id) => {
  const res = await API.get(`/products/${id}`);
  return res.data;
};

// ========== PRODUCT APIs (ADMIN ONLY) ==========
export const createProduct = async (productData) => {
  const adminToken = localStorage.getItem('adminToken');
  const res = await axios.post(`http://localhost:5000/api/products`, productData, {
    headers: { 
      'Content-Type': 'multipart/form-data',
      Authorization: `Bearer ${adminToken}` 
    }
  });
  return res.data;
};

export const updateProduct = async (id, productData) => {
  const adminToken = localStorage.getItem('adminToken');
  const res = await axios.put(`http://localhost:5000/api/products/${id}`, productData, {
    headers: { 
      'Content-Type': 'multipart/form-data',
      Authorization: `Bearer ${adminToken}` 
    }
  });
  return res.data;
};

export const deleteProduct = async (id) => {
  const adminToken = localStorage.getItem('adminToken');
  const res = await axios.delete(`http://localhost:5000/api/products/${id}`, {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  return res.data;
};

// ========== ADMIN APIs ==========
export const fetchAdminStats = async () => {
  const adminToken = localStorage.getItem('adminToken');
  const res = await axios.get(`http://localhost:5000/api/admin/stats`, {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  return res.data;
};

// ========== CART APIs ==========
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