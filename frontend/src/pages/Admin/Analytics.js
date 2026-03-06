import React, { useState, useEffect, useCallback } from 'react'; // Add useCallback
import { 
  FaShoppingBag, 
  FaRupeeSign, 
  FaUsers, 
  FaBoxes, 
  FaChartLine,
  FaCalendarAlt,
  FaDownload,
  FaSpinner
} from 'react-icons/fa';
import axios from 'axios';
import AdminLayout from '../../components/AdminLayout';

const Analytics = () => {
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30');
  const [analytics, setAnalytics] = useState({
    overview: {
      totalOrders: 0,
      totalProducts: 0,
      totalUsers: 0,
      totalRevenue: 0,
      todayRevenue: 0,
      todayOrders: 0
    },
    topProducts: [],
    monthlySales: []
  });

  // Wrap loadAnalytics in useCallback
  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await axios.get(`http://localhost:5000/api/admin/analytics?days=${dateRange}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAnalytics(res.data.data);
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      setLoading(false);
    }
  }, [dateRange]); // Add dateRange as dependency

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]); // Now loadAnalytics is a stable dependency

  const formatCurrency = (amount) => {
    return `Rs. ${amount.toLocaleString()}`;
  };

  // ... rest of your component (keep all the JSX exactly as is)
  if (loading) {
    return (
      <AdminLayout>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '50vh',
          flexDirection: 'column',
          gap: '1rem'
        }}>
          <FaSpinner className="spinner" style={{ fontSize: '3rem', color: '#007bff' }} />
          <p>Loading analytics data...</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      {/* Keep all your existing JSX exactly as is */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ color: '#333', marginBottom: '1rem' }}>Analytics Dashboard</h1>
        
        {/* Date Range Selector */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          background: 'white',
          padding: '1rem',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          marginBottom: '2rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <FaCalendarAlt style={{ color: '#007bff' }} />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              style={{
                padding: '0.5rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '1rem'
              }}
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
              <option value="365">This year</option>
            </select>
          </div>
          <button
            style={{
              padding: '0.5rem 1rem',
              background: '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            <FaDownload /> Export Report
          </button>
        </div>

        {/* Overview Cards */}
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ color: '#666', margin: '0 0 0.5rem' }}>Total Revenue</p>
                <h2 style={{ margin: 0, color: '#333' }}>{formatCurrency(analytics.overview.totalRevenue)}</h2>
              </div>
              <FaRupeeSign style={{ fontSize: '2rem', color: '#007bff', opacity: 0.5 }} />
            </div>
            <p style={{ margin: '0.5rem 0 0', color: '#28a745', fontSize: '0.9rem' }}>
              ↑ {analytics.overview.todayRevenue > 0 ? formatCurrency(analytics.overview.todayRevenue) : 'Rs. 0'} today
            </p>
          </div>

          <div style={{
            background: 'white',
            padding: '1.5rem',
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            borderTop: '4px solid #28a745'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ color: '#666', margin: '0 0 0.5rem' }}>Total Orders</p>
                <h2 style={{ margin: 0, color: '#333' }}>{analytics.overview.totalOrders}</h2>
              </div>
              <FaShoppingBag style={{ fontSize: '2rem', color: '#28a745', opacity: 0.5 }} />
            </div>
            <p style={{ margin: '0.5rem 0 0', color: '#28a745', fontSize: '0.9rem' }}>
              ↑ {analytics.overview.todayOrders} orders today
            </p>
          </div>

          <div style={{
            background: 'white',
            padding: '1.5rem',
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            borderTop: '4px solid #ffc107'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ color: '#666', margin: '0 0 0.5rem' }}>Total Products</p>
                <h2 style={{ margin: 0, color: '#333' }}>{analytics.overview.totalProducts}</h2>
              </div>
              <FaBoxes style={{ fontSize: '2rem', color: '#ffc107', opacity: 0.5 }} />
            </div>
          </div>

          <div style={{
            background: 'white',
            padding: '1.5rem',
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            borderTop: '4px solid #dc3545'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ color: '#666', margin: '0 0 0.5rem' }}>Total Users</p>
                <h2 style={{ margin: 0, color: '#333' }}>{analytics.overview.totalUsers}</h2>
              </div>
              <FaUsers style={{ fontSize: '2rem', color: '#dc3545', opacity: 0.5 }} />
            </div>
          </div>
        </div>

        {/* Monthly Sales Chart */}
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '1.5rem',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          marginBottom: '2rem'
        }}>
          <h3 style={{ margin: '0 0 1.5rem', color: '#333', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FaChartLine style={{ color: '#007bff' }} /> Monthly Sales
          </h3>
          
          <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'flex-end', height: '200px' }}>
            {analytics.monthlySales.map((month, index) => (
              <div key={index} style={{ textAlign: 'center', width: '60px' }}>
                <div style={{
                  height: `${(month.revenue / Math.max(...analytics.monthlySales.map(m => m.revenue)) * 150)}px`,
                  width: '40px',
                  background: '#007bff',
                  borderRadius: '4px 4px 0 0',
                  margin: '0 auto',
                  opacity: 0.7 + (index * 0.05)
                }} />
                <p style={{ margin: '0.5rem 0 0', fontSize: '0.8rem', color: '#666' }}>{month.month}</p>
                <p style={{ margin: '0', fontSize: '0.7rem', color: '#28a745' }}>{formatCurrency(month.revenue)}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Top Selling Products */}
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '1.5rem',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ margin: '0 0 1.5rem', color: '#333' }}>Top Selling Products</h3>
          
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #dee2e6' }}>
                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Product</th>
                <th style={{ padding: '0.75rem', textAlign: 'center' }}>Quantity Sold</th>
                <th style={{ padding: '0.75rem', textAlign: 'right' }}>Revenue</th>
              </tr>
            </thead>
            <tbody>
              {analytics.topProducts.map((product, index) => (
                <tr key={index} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span style={{
                        background: '#007bff',
                        color: 'white',
                        width: '24px',
                        height: '24px',
                        borderRadius: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.8rem'
                      }}>
                        {index + 1}
                      </span>
                      {product.name || 'Unknown Product'}
                    </div>
                  </td>
                  <td style={{ padding: '0.75rem', textAlign: 'center', fontWeight: 'bold' }}>
                    {product.quantity}
                  </td>
                  <td style={{ padding: '0.75rem', textAlign: 'right', color: '#28a745', fontWeight: 'bold' }}>
                    {formatCurrency(product.revenue)}
                  </td>
                </tr>
              ))}
              {analytics.topProducts.length === 0 && (
                <tr>
                  <td colSpan="3" style={{ padding: '2rem', textAlign: 'center', color: '#999' }}>
                    No sales data available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
};

export default Analytics;