import React, { createContext, useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
// REMOVE THIS LINE: import { useCart } from './CartContext';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  // REMOVE THIS LINE: const { clearCart } = useCart();

  useEffect(() => {
    console.log('🔍 AuthProvider mounted');
    const token = localStorage.getItem('token');
    console.log('🔍 Token from localStorage:', token ? 'exists' : 'none');
    if (token) {
      fetchUser();
    } else {
      console.log('🔍 No token, setting loading false');
      setLoading(false);
    }
  }, []);

  const fetchUser = async () => {
    try {
      console.log('🔍 Fetching user data...');
      const token = localStorage.getItem('token');
      const res = await axios.get(`${process.env.REACT_APP_API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('🔍 User data received:', res.data.data);
      console.log('🔍 User role:', res.data.data.role);
      setUser(res.data.data);
    } catch (err) {
      console.error('❌ Failed to fetch user:', err);
      localStorage.removeItem('token');
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password, rememberMe = false) => {
    try {
      console.log('🔍 Login attempt for:', email);
      const res = await axios.post(`${process.env.REACT_APP_API_URL}/auth/login`, {
        email, password, rememberMe
      });
      
      console.log('🔍 Login response:', res.data);
      console.log('🔍 User role from login:', res.data.user.role);
      
      localStorage.setItem('token', res.data.token);
      setUser(res.data.user);
      
      console.log('🔍 Login successful, isAdmin:', res.data.user.role === 'admin');
      return { success: true };
    } catch (err) {
      console.error('❌ Login error:', err);
      return { 
        success: false, 
        error: err.response?.data?.error || 'Login failed' 
      };
    }
  };

  const register = async (name, email, password) => {
    try {
      const res = await axios.post(`${process.env.REACT_APP_API_URL}/auth/register`, {
        name, email, password
      });
      
      localStorage.setItem('token', res.data.token);
      setUser(res.data.user);
      
      return { success: true };
    } catch (err) {
      return { 
        success: false, 
        error: err.response?.data?.error || 'Registration failed' 
      };
    }
  };

  const logout = async () => {
    try {
      await axios.post(`${process.env.REACT_APP_API_URL}/auth/logout`);
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      localStorage.removeItem('token');
      setUser(null);
      // REMOVED clearCart() from here
      navigate('/');
    }
  };

  const updateProfile = async (data) => {
    try {
      const res = await axios.put(
        `${process.env.REACT_APP_API_URL}/auth/update-profile`,
        data,
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );
      
      setUser(res.data.data);
      return { success: true };
    } catch (err) {
      return { 
        success: false, 
        error: err.response?.data?.error || 'Update failed' 
      };
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      await axios.put(
        `${process.env.REACT_APP_API_URL}/auth/change-password`,
        { currentPassword, newPassword },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );
      
      return { success: true };
    } catch (err) {
      return { 
        success: false, 
        error: err.response?.data?.error || 'Password change failed' 
      };
    }
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin'
  };

  console.log('🔍 Current auth state:', { 
    user: user?.email, 
    role: user?.role, 
    loading,
    isAdmin: user?.role === 'admin' 
  });

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};