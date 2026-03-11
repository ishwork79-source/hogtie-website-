import React, { useEffect, useState } from 'react';
import { useProducts } from '../../context/ProductContext';
import { Link } from 'react-router-dom';
import { FaUsers, FaBoxes, FaShoppingBag, FaRupeeSign } from 'react-icons/fa';
import AdminLayout from '../../components/AdminLayout';
import axios from 'axios'; // 👈 ADD THIS IMPORT

const Dashboard = () => {
  const { products } = useProducts();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0
  });
  const [loading, setLoading] = useState(true); // 👈 ADD LOADING STATE

  // 👇 ADD THIS NEW useEffect TO FETCH ORDER STATS
  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:5000/api/admin/orders/stats/summary', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (response.data.success) {
          setStats(prev => ({
            ...prev,
            totalOrders: response.data.data.total || 0,
            totalRevenue: response.data.data.totalRevenue || 0,
            totalUsers: response.data.data.totalUsers || 0 // If your API returns this
          }));
        }
      } catch (error) {
        console.error('Error fetching order stats:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchDashboardStats();
  }, []);

  // Update products count from context
  useEffect(() => {
    setStats(prev => ({
      ...prev,
      totalProducts: products.length
    }));
  }, [products]);

  // 👇 ADD THIS TO FETCH USERS COUNT (if you want)
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:5000/api/admin/users', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (response.data.success) {
          setStats(prev => ({
            ...prev,
            totalUsers: response.data.data.length || 0
          }));
        }
      } catch (error) {
        console.error('Error fetching users:', error);
      }
    };
    
    fetchUsers();
  }, []);

  return (
    <AdminLayout>
      <h1 style={{ marginBottom: '2rem', color: '#333' }}>Dashboard</h1>

      {/* Stats Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          borderTop: '4px solid #007bff'
        }}>
          <FaUsers style={{ fontSize: '2rem', color: '#007bff', marginBottom: '0.5rem' }} />
          <h3 style={{ margin: '0 0 0.5rem', color: '#666' }}>Total Users</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: 0, color: '#333' }}>
            {loading ? '...' : stats.totalUsers}
          </p>
        </div>

        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          borderTop: '4px solid #28a745'
        }}>
          <FaBoxes style={{ fontSize: '2rem', color: '#28a745', marginBottom: '0.5rem' }} />
          <h3 style={{ margin: '0 0 0.5rem', color: '#666' }}>Total Products</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: 0, color: '#333' }}>
            {stats.totalProducts}
          </p>
        </div>

        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          borderTop: '4px solid #ffc107'
        }}>
          <FaShoppingBag style={{ fontSize: '2rem', color: '#ffc107', marginBottom: '0.5rem' }} />
          <h3 style={{ margin: '0 0 0.5rem', color: '#666' }}>Total Orders</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: 0, color: '#333' }}>
            {loading ? '...' : stats.totalOrders}
          </p>
        </div>

        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          borderTop: '4px solid #dc3545'
        }}>
          <FaRupeeSign style={{ fontSize: '2rem', color: '#dc3545', marginBottom: '0.5rem' }} />
          <h3 style={{ margin: '0 0 0.5rem', color: '#666' }}>Total Revenue</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: 0, color: '#333' }}>
            Rs. {stats.totalRevenue.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '1.5rem',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <h2 style={{ marginTop: 0, marginBottom: '1.5rem', color: '#333' }}>Quick Actions</h2>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <Link to="/admin/products/new" style={{
            padding: '0.75rem 1.5rem',
            background: '#007bff',
            color: 'white',
            textDecoration: 'none',
            borderRadius: '6px',
            display: 'inline-block'
          }}>
            Add New Product
          </Link>
          <Link to="/admin/categories" style={{
            padding: '0.75rem 1.5rem',
            background: '#28a745',
            color: 'white',
            textDecoration: 'none',
            borderRadius: '6px',
            display: 'inline-block'
          }}>
            Manage Categories
          </Link>
          <Link to="/admin/filters" style={{
            padding: '0.75rem 1.5rem',
            background: '#ffc107',
            color: '#333',
            textDecoration: 'none',
            borderRadius: '6px',
            display: 'inline-block'
          }}>
            Manage Filters
          </Link>
          <Link to="/admin/analytics" style={{
            padding: '0.75rem 1.5rem',
            background: '#17a2b8',
            color: 'white',
            textDecoration: 'none',
            borderRadius: '6px',
            display: 'inline-block'
          }}>
            View Analytics
          </Link>
        </div>
      </div>
    </AdminLayout>
  );
};

export default Dashboard;