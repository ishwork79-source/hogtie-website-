import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  FaBox, FaTruck, FaCheckCircle, FaTimesCircle, 
  FaSpinner, FaEye, FaClock, FaExclamationCircle 
} from 'react-icons/fa';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/orders/myorders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('📦 Orders from server:', response.data);
      setOrders(response.data.data || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: { 
        color: '#ffc107', 
        text: 'Pending', 
        icon: <FaClock />,
        bg: '#fff3cd'
      },
      processing: { 
        color: '#17a2b8', 
        text: 'Processing', 
        icon: <FaSpinner />,
        bg: '#d1ecf1'
      },
      shipped: { 
        color: '#007bff', 
        text: 'Shipped', 
        icon: <FaTruck />,
        bg: '#cce5ff'
      },
      delivered: { 
        color: '#28a745', 
        text: 'Delivered', 
        icon: <FaCheckCircle />,
        bg: '#d4edda'
      },
      cancelled: { 
        color: '#dc3545', 
        text: 'Cancelled', 
        icon: <FaTimesCircle />,
        bg: '#f8d7da'
      }
    };
    
    const badge = badges[status] || badges.pending;
    
    return (
      <span style={{
        background: badge.bg,
        color: badge.color,
        padding: '0.3rem 0.8rem',
        borderRadius: '20px',
        fontSize: '0.8rem',
        fontWeight: '600',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '5px',
        border: `1px solid ${badge.color}20`
      }}>
        {badge.icon} {badge.text}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="page-container" style={{ textAlign: 'center', padding: '3rem' }}>
        <FaSpinner className="spinner" style={{ fontSize: '2rem', color: '#007bff' }} />
        <p>Loading your orders...</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '2rem' }}>
        <h1 style={{ fontSize: '2rem', color: '#333', marginBottom: '2rem' }}>My Orders</h1>
        
        {orders.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '3rem',
            background: 'white',
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
          }}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📦</div>
            <h3 style={{ color: '#333', marginBottom: '0.5rem' }}>No orders yet</h3>
            <p style={{ color: '#666', marginBottom: '2rem' }}>Looks like you haven't placed any orders</p>
            <button
              onClick={() => navigate('/our-products')}
              style={{
                padding: '0.75rem 2rem',
                background: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                fontSize: '1rem',
                cursor: 'pointer'
              }}
            >
              Start Shopping
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {orders.map(order => (
              <div
                key={order._id}
                style={{
                  background: 'white',
                  borderRadius: '12px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                  padding: '1.5rem'
                }}
              >
                {/* Order Header */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '1rem',
                  paddingBottom: '1rem',
                  borderBottom: '1px solid #eee'
                }}>
                  <div>
                    <span style={{ fontSize: '0.9rem', color: '#666' }}>Order #</span>
                    <span style={{ fontWeight: 'bold', marginLeft: '0.5rem' }}>
                      {order._id.slice(-8).toUpperCase()}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span style={{ fontSize: '0.9rem', color: '#666' }}>
                      {new Date(order.createdAt).toLocaleDateString()}
                    </span>
                    {getStatusBadge(order.status)}
                  </div>
                </div>

                {/* Order Items */}
                <div style={{ marginBottom: '1rem' }}>
                  {order.items.map((item, index) => (
                    <div
                      key={index}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '0.5rem 0',
                        borderBottom: index < order.items.length - 1 ? '1px solid #f0f0f0' : 'none'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <img
                          src={item.product?.imageUrl || '/placeholder.jpg'}
                          alt={item.name}
                          style={{
                            width: '50px',
                            height: '50px',
                            borderRadius: '4px',
                            objectFit: 'cover'
                          }}
                        />
                        <div>
                          <div style={{ fontWeight: '500' }}>{item.name}</div>
                          <div style={{ fontSize: '0.9rem', color: '#666' }}>
                            Qty: {item.quantity} × Rs. {item.price.toLocaleString()}
                          </div>
                        </div>
                      </div>
                      <div style={{ fontWeight: 'bold', color: '#28a745' }}>
                        Rs. {(item.price * item.quantity).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Order Footer */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: '1rem',
                  borderTop: '1px solid #eee'
                }}>
                  <div style={{ fontSize: '1.1rem' }}>
                    <span style={{ color: '#666' }}>Total: </span>
                    <span style={{ fontWeight: 'bold', color: '#28a745' }}>
                      Rs. {order.totalAmount.toLocaleString()}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {order.status === 'shipped' && order.trackingNumber && (
                      <span style={{
                        fontSize: '0.8rem',
                        background: '#e7f3ff',
                        color: '#007bff',
                        padding: '0.2rem 0.5rem',
                        borderRadius: '4px'
                      }}>
                        Tracking: {order.trackingNumber}
                      </span>
                    )}
                    <button
                      onClick={() => navigate(`/order-confirmation/${order._id}`)}
                      style={{
                        padding: '0.5rem 1rem',
                        background: 'none',
                        border: '1px solid #007bff',
                        color: '#007bff',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.background = '#007bff';
                        e.target.style.color = 'white';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.background = 'none';
                        e.target.style.color = '#007bff';
                      }}
                    >
                      <FaEye /> View Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyOrders;