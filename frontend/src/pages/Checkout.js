import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { FaSpinner, FaCreditCard, FaMapMarkerAlt } from 'react-icons/fa';

const Checkout = () => {
  const navigate = useNavigate();
  const { cartItems, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  
  const [shippingAddress, setShippingAddress] = useState({
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'India'
  });

  const [paymentMethod, setPaymentMethod] = useState('cash_on_delivery');

  useEffect(() => {
    // Redirect to cart if cart is empty
    if (!cartItems || cartItems.length === 0) {
      navigate('/cart');
    }
  }, [cartItems, navigate]);

  const handleAddressChange = (e) => {
    setShippingAddress({
      ...shippingAddress,
      [e.target.name]: e.target.value
    });
  };

  const validateAddress = () => {
    return (
      shippingAddress.street.trim() &&
      shippingAddress.city.trim() &&
      shippingAddress.state.trim() &&
      shippingAddress.zipCode.trim() &&
      shippingAddress.country.trim()
    );
  };

  const handlePlaceOrder = async () => {
    if (!validateAddress()) {
      alert('Please fill in all shipping address fields');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        'http://localhost:5000/api/orders',
        {
          shippingAddress,
          paymentMethod
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (response.data.success) {
        // Clear cart after successful order
        await clearCart();
        
        // Navigate to order confirmation
        navigate(`/order-confirmation/${response.data.data._id}`);
      }
    } catch (error) {
      console.error('Order placement error:', error);
      alert('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!cartItems || cartItems.length === 0) {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="page-container">
      <div className="checkout-container">
        <h1 className="text-center mb-4">Checkout</h1>

        <div className="checkout-content">
          {/* Cart Summary */}
          <div className="checkout-cart-summary">
            <h3>Order Summary</h3>
            <div className="cart-items-preview">
              {cartItems.map(item => (
                <div key={item.id} className="preview-item">
                  <div className="preview-item-image">
                    <img src={item.imageUrl || '/placeholder.jpg'} alt={item.name} />
                  </div>
                  <div className="preview-item-details">
                    <h4>{item.name}</h4>
                    <p>Qty: {item.quantity}</p>
                  </div>
                  <div className="preview-item-price">
                    Rs. {(item.price * item.quantity).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
            <div className="checkout-total">
              <span>Total Amount:</span>
              <span className="total-amount">Rs. {cartTotal.toLocaleString()}</span>
            </div>
          </div>

          {/* Shipping & Payment Form */}
          <div className="checkout-form">
            <h3>
              <FaMapMarkerAlt /> Shipping Address
            </h3>
            
            <div className="form-group">
              <label>Street Address *</label>
              <input
                type="text"
                name="street"
                value={shippingAddress.street}
                onChange={handleAddressChange}
                placeholder="123 Main St"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>City *</label>
                <input
                  type="text"
                  name="city"
                  value={shippingAddress.city}
                  onChange={handleAddressChange}
                  placeholder="Mumbai"
                  required
                />
              </div>

              <div className="form-group">
                <label>State *</label>
                <input
                  type="text"
                  name="state"
                  value={shippingAddress.state}
                  onChange={handleAddressChange}
                  placeholder="Maharashtra"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>ZIP Code *</label>
                <input
                  type="text"
                  name="zipCode"
                  value={shippingAddress.zipCode}
                  onChange={handleAddressChange}
                  placeholder="400001"
                  required
                />
              </div>

              <div className="form-group">
                <label>Country *</label>
                <input
                  type="text"
                  name="country"
                  value={shippingAddress.country}
                  onChange={handleAddressChange}
                  placeholder="India"
                  required
                />
              </div>
            </div>

            <h3 style={{ marginTop: '2rem' }}>
              <FaCreditCard /> Payment Method
            </h3>

            <div className="payment-options">
              <label className="payment-option">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cash_on_delivery"
                  checked={paymentMethod === 'cash_on_delivery'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <span>Cash on Delivery</span>
              </label>

              <label className="payment-option">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="credit_card"
                  checked={paymentMethod === 'credit_card'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  disabled
                />
                <span>Credit Card (Coming Soon)</span>
              </label>

              <label className="payment-option">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="upi"
                  checked={paymentMethod === 'upi'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  disabled
                />
                <span>UPI (Coming Soon)</span>
              </label>
            </div>

            {/* Simple, clear buttons */}
            <div className="checkout-actions">
              <button 
                className="btn-cart-return"
                onClick={() => navigate('/cart')}
              >
                ← Back to Cart
              </button>
              <button 
                className="btn-place-order"
                onClick={handlePlaceOrder}
                disabled={loading}
              >
                {loading ? <FaSpinner className="spinner" /> : '✓ Place Order'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;