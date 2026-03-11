import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaCheckCircle, FaTruck, FaHome, FaBox } from 'react-icons/fa';

const OrderConfirmation = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/orders/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrder(response.data.data);
    } catch (error) {
      console.error('Error fetching order:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: { color: '#ffc107', text: 'Pending', bg: '#fff3cd' },
      processing: { color: '#17a2b8', text: 'Processing', bg: '#d1ecf1' },
      shipped: { color: '#007bff', text: 'Shipped', bg: '#cce5ff' },
      delivered: { color: '#28a745', text: 'Delivered', bg: '#d4edda' },
      cancelled: { color: '#dc3545', text: 'Cancelled', bg: '#f8d7da' }
    };
    const badge = badges[status] || badges.pending;
    return (
      <span style={{
        background: badge.bg,
        color: badge.color,
        padding: '0.3rem 0.8rem',
        borderRadius: '20px',
        fontWeight: '600',
        border: `1px solid ${badge.color}40`
      }}>
        {badge.text}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="page-container" style={{ textAlign: 'center', padding: '3rem' }}>
        <p>Loading order details...</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem' }}>
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '2rem',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '4rem', color: '#28a745', marginBottom: '1rem' }}>
            <FaCheckCircle />
          </div>
          
          <h1 style={{ color: '#333', marginBottom: '0.5rem' }}>Order Placed Successfully!</h1>
          <p style={{ color: '#666', marginBottom: '2rem' }}>
            Order #{order?._id.slice(-8).toUpperCase()}
          </p>

          <div style={{
            background: '#f8f9fa',
            borderRadius: '8px',
            padding: '1.5rem',
            textAlign: 'left',
            marginBottom: '2rem'
          }}>
            <h3 style={{ marginBottom: '1rem' }}>Order Summary</h3>
            {order?.items.map((item, index) => (
              <div key={index} style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '0.5rem 0',
                borderBottom: index < order.items.length - 1 ? '1px solid #dee2e6' : 'none'
              }}>
                <span>{item.name} x {item.quantity}</span>
                <span style={{ fontWeight: 'bold', color: '#28a745' }}>
                  Rs. {(item.price * item.quantity).toLocaleString()}
                </span>
              </div>
            ))}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginTop: '1rem',
              paddingTop: '1rem',
              borderTop: '2px solid #dee2e6',
              fontSize: '1.2rem',
              fontWeight: 'bold'
            }}>
              <span>Total:</span>
              <span style={{ color: '#28a745' }}>Rs. {order?.totalAmount.toLocaleString()}</span>
            </div>

            <div style={{ marginTop: '1.5rem' }}>
              <h4>Shipping Address</h4>
              <p style={{ color: '#666', margin: '0.5rem 0' }}>
                {order?.shippingAddress.street}<br />
                {order?.shippingAddress.city}, {order?.shippingAddress.state} - {order?.shippingAddress.zipCode}<br />
                {order?.shippingAddress.country}
              </p>
            </div>

            <div style={{ marginTop: '1.5rem' }}>
              <h4>Order Status</h4>
              {getStatusBadge(order?.status)}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button
              onClick={() => navigate('/our-products')}
              style={{
                padding: '0.75rem 1.5rem',
                background: '#6c757d',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              <FaHome /> Continue Shopping
            </button>
            <button
              onClick={() => navigate('/my-orders')}
              style={{
                padding: '0.75rem 1.5rem',
                background: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              <FaBox /> View My Orders
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;