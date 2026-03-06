import React, { createContext, useState, useContext, useEffect, useCallback, useRef } from 'react';
import { fetchProducts } from '../services/api';
import axios from 'axios';

const ProductContext = createContext();

export const useProducts = () => useContext(ProductContext);

export const ProductProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [categories, setCategories] = useState({});
  const hasFetched = useRef(false); // Prevent double fetching

  const loadProducts = useCallback(async () => {
    try {
      const response = await fetchProducts();
      setProducts(response.data || []);
      setError(null);
    } catch (err) {
      console.error('Failed to load products:', err);
      setError('Failed to load products');
    }
  }, []);

  const loadCategories = useCallback(async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/categories');
      const catMap = {};
      res.data.data.forEach(cat => {
        catMap[cat._id] = cat.name;
      });
      setCategories(catMap);
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  }, []);

  // Load data only once on mount
  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;
    
    const loadData = async () => {
      setLoading(true);
      await Promise.all([loadProducts(), loadCategories()]);
      setLoading(false);
    };
    
    loadData();
  }, [loadProducts, loadCategories]); // Dependencies are stable due to useCallback

  const refreshProducts = useCallback(async () => {
    await loadProducts();
    await loadCategories();
  }, [loadProducts, loadCategories]);

  const getProductById = useCallback((id) => {
    return products.find(p => p._id === id || p.id === id);
  }, [products]);

  const value = {
    products,
    loading,
    error,
    refreshProducts,
    getProductById,
    categories
  };

  return <ProductContext.Provider value={value}>{children}</ProductContext.Provider>;
};