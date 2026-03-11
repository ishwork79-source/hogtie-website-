import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import CartItem from '../components/CartItem';

const Cart = () => {
  const { cartItems, cartTotal, clearCart, loading } = useCart();
  const navigate = useNavigate();

  // DEBUG: Log whenever cartItems changes
  useEffect(() => {
    console.log('🛒 Cart component - useCart hook returned:', {
      cartItems: cartItems,
      length: cartItems?.length,
      cartTotal: cartTotal,
      loading: loading
    });
  }, [cartItems, cartTotal, loading]);

  // DEBUG: Add to window for easy access
  useEffect(() => {
    window.cartDebug = {
      cartItems,
      cartTotal,
      loading
    };
    console.log('🔍 Cart debug object attached to window.cartDebug');
  }, [cartItems, cartTotal, loading]);

  // ✅ UPDATED: Navigate to checkout page instead of alert
  const handleCheckout = () => {
    navigate('/checkout');
  };

  if (loading) {
    return <div>Loading cart...</div>;
  }

  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="page-container">
        <div className="cart-container">
          <h2 className="text-center mb-4">Your Cart</h2>
          <div className="empty-cart">
            <div className="empty-cart-icon">🛒</div>
            <h3>Your cart is empty</h3>
            <p>Looks like you haven't added anything to your cart yet</p>
            <button 
              className="btn-primary"
              onClick={() => navigate('/our-products')}
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="cart-container">
        <h2 className="text-center mb-4">Shopping Cart</h2>
        
        <div className="cart-items">
          {cartItems.map((item) => (
            <CartItem key={item.id} item={item} />
          ))}
        </div>
        
        <div className="cart-summary">
          <div className="cart-total">
            <span>Total:</span>
            <span className="total-amount">Rs. {cartTotal.toLocaleString()}.00</span>
          </div>
          
          <div className="cart-actions">
            <button 
              className="btn-continue"
              onClick={() => navigate('/our-products')}
            >
              Continue Shopping
            </button>
            <button 
              className="btn-clear"
              onClick={clearCart}
            >
              Clear Cart
            </button>
            <button 
              className="btn-checkout"
              onClick={handleCheckout}
            >
              Proceed to Checkout
            </button>
            
          </div>
        </div>
      </div>
    </div>
    
  );
};

export default Cart;