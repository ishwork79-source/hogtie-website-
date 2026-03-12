import React, { useState, useEffect } from 'react';
import { FaSpinner, FaEye } from 'react-icons/fa';
import axios from 'axios';
import AdminLayout from '../../components/AdminLayout';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showOrders, setShowOrders] = useState(false);
  const [userOrders, setUserOrders] = useState([]);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const adminToken = localStorage.getItem('adminToken');
      console.log('🔑 Admin token:', adminToken ? 'Exists' : 'Missing');
      
      if (!adminToken) {
        setError('No admin token found. Please login again.');
        setLoading(false);
        return;
      }

      console.log('📡 Fetching users from API...');
      const res = await axios.get('http://localhost:5000/api/admin/users', {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      
      console.log('📦 API Response:', res.data);
      console.log('👥 Users data:', res.data.data);
      console.log('🔢 Total users:', res.data.data?.length);
      
      setUsers(res.data.data || []);
    } catch (err) {
      console.error('❌ Failed to load users:', err);
      console.error('❌ Error response:', err.response);
      console.error('❌ Error message:', err.message);
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadUserOrders = async (userId) => {
    try {
      const adminToken = localStorage.getItem('adminToken');
      const res = await axios.get(`http://localhost:5000/api/admin/users/${userId}/orders`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      setUserOrders(res.data.data || []);
      setShowOrders(true);
    } catch (err) {
      console.error('Failed to load user orders:', err);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <FaSpinner className="spinner" style={{ fontSize: '2rem', color: '#007bff' }} />
          <p>Loading users...</p>
        </div>
      </AdminLayout>
    );
  }

  if (error) {
    return (
      <AdminLayout>
        <div style={{ 
          textAlign: 'center', 
          padding: '3rem',
          background: '#f8d7da',
          color: '#721c24',
          borderRadius: '8px',
          margin: '2rem'
        }}>
          <h3>Error Loading Users</h3>
          <p>{error}</p>
          <button 
            onClick={loadUsers}
            style={{
              padding: '0.5rem 1rem',
              background: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              marginTop: '1rem',
              cursor: 'pointer'
            }}
          >
            Try Again
          </button>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <h1 style={{ marginBottom: '2rem', color: '#333' }}>User Management</h1>

      {/* Debug info - remove later */}
      <div style={{ 
        marginBottom: '1rem', 
        padding: '1rem', 
        background: '#e9ecef', 
        borderRadius: '4px',
        fontSize: '0.9rem'
      }}>
        <strong>Debug:</strong> Found {users.length} users
      </div>

      <div style={{ background: 'white', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', overflow: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
              <th style={{ padding: '1rem', textAlign: 'left' }}>User</th>
              <th style={{ padding: '1rem', textAlign: 'left' }}>Email</th>
              <th style={{ padding: '1rem', textAlign: 'center' }}>Role</th>
              <th style={{ padding: '1rem', textAlign: 'center' }}>Joined</th>
              <th style={{ padding: '1rem', textAlign: 'center' }}>Orders</th>
              <th style={{ padding: '1rem', textAlign: 'center' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ padding: '2rem', textAlign: 'center', color: '#999' }}>
                  No users found
                </td>
              </tr>
            ) : (
              users.map(user => (
                <tr key={user._id} style={{ borderBottom: '1px solid #dee2e6' }}>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '20px',
                        background: '#007bff',
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.2rem',
                        fontWeight: 'bold'
                      }}>
                        {user.name?.charAt(0).toUpperCase()}
                      </div>
                      <span>{user.name}</span>
                    </div>
                  </td>
                  <td style={{ padding: '1rem', color: '#666' }}>{user.email}</td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <span style={{
                      background: user.role === 'admin' ? '#007bff' : '#28a745',
                      color: 'white',
                      padding: '0.2rem 0.5rem',
                      borderRadius: '4px',
                      fontSize: '0.8rem'
                    }}>
                      {user.role}
                    </span>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center', color: '#666' }}>
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center', fontWeight: 'bold' }}>
                    {user.orderCount || 0}
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <button
                      onClick={() => {
                        setSelectedUser(user);
                        loadUserOrders(user._id);
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#007bff',
                        cursor: 'pointer',
                        fontSize: '1.2rem'
                      }}
                    >
                      <FaEye />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* User Orders Modal */}
      {showOrders && selectedUser && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            padding: '2rem',
            borderRadius: '8px',
            maxWidth: '800px',
            width: '90%',
            maxHeight: '80vh',
            overflowY: 'auto'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ margin: 0 }}>
                Orders - {selectedUser.name}
              </h3>
              <button
                onClick={() => setShowOrders(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '1.5rem',
                  cursor: 'pointer',
                  color: '#666'
                }}
              >
                ×
              </button>
            </div>

            {userOrders.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#999', padding: '2rem' }}>
                No orders found for this user
              </p>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #dee2e6' }}>
                    <th style={{ padding: '0.5rem', textAlign: 'left' }}>Order ID</th>
                    <th style={{ padding: '0.5rem', textAlign: 'left' }}>Date</th>
                    <th style={{ padding: '0.5rem', textAlign: 'right' }}>Items</th>
                    <th style={{ padding: '0.5rem', textAlign: 'right' }}>Total</th>
                    <th style={{ padding: '0.5rem', textAlign: 'center' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {userOrders.map(order => (
                    <tr key={order._id} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '0.5rem' }}>{order.orderId || order._id.slice(-6)}</td>
                      <td style={{ padding: '0.5rem' }}>{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td style={{ padding: '0.5rem', textAlign: 'right' }}>{order.items?.length || 0}</td>
                      <td style={{ padding: '0.5rem', textAlign: 'right', color: '#28a745', fontWeight: 'bold' }}>
                        Rs. {order.totalAmount?.toLocaleString()}
                      </td>
                      <td style={{ padding: '0.5rem', textAlign: 'center' }}>
                        <span style={{
                          background: order.status === 'delivered' ? '#28a745' :
                                     order.status === 'shipped' ? '#007bff' :
                                     order.status === 'pending' ? '#ffc107' : '#6c757d',
                          color: 'white',
                          padding: '0.2rem 0.5rem',
                          borderRadius: '4px',
                          fontSize: '0.8rem'
                        }}>
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminUsers;