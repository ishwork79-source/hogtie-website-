import React from 'react';
import { FaTrash, FaPlus, FaMinus } from 'react-icons/fa';
import { useCart } from '../context/CartContext';

const CartItem = ({ item }) => {
  const { updateQuantity, removeFromCart } = useCart();

  const handleIncrement = () => {
    updateQuantity(item.id, item.quantity + 1);
  };

  const handleDecrement = () => {
    if (item.quantity > 1) {
      updateQuantity(item.id, item.quantity - 1);
    } else {
      removeFromCart(item.id);
    }
  };

  return (
    <div className="cart-item" style={{
      display: 'grid',
      gridTemplateColumns: 'auto 1fr auto',
      gap: '1rem',
      alignItems: 'center',
      padding: '1rem',
      borderBottom: '1px solid #eee'
    }}>
      <div className="cart-item-image" style={{
        width: '80px',
        height: '80px',
        background: '#f0f0f0',
        borderRadius: '4px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {item.imageUrl ? (
          <img src={item.imageUrl} alt={item.name} style={{ maxWidth: '100%', maxHeight: '100%' }} />
        ) : (
          <div style={{ fontSize: '2rem' }}>📷</div>
        )}
      </div>
      
      <div className="cart-item-details">
        <h4 style={{ margin: '0 0 0.5rem 0', color: '#333' }}>{item.name}</h4>
        <p className="cart-item-price" style={{ color: '#28a745', fontWeight: 'bold', margin: 0 }}>
          Rs. {Number(item.price).toLocaleString()}.00
        </p>
      </div>
      
      <div className="cart-item-actions" style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        alignItems: 'flex-end'
      }}>
        <div className="quantity-controls" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}>
          <button 
            className="quantity-btn"
            onClick={handleDecrement}
            style={{
              width: '30px',
              height: '30px',
              background: '#f8f9fa',
              border: '1px solid #ddd',
              borderRadius: '4px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <FaMinus />
          </button>
          <span className="quantity" style={{
            fontWeight: 'bold',
            minWidth: '30px',
            textAlign: 'center'
          }}>{item.quantity}</span>
          <button 
            className="quantity-btn"
            onClick={handleIncrement}
            style={{
              width: '30px',
              height: '30px',
              background: '#f8f9fa',
              border: '1px solid #ddd',
              borderRadius: '4px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <FaPlus />
          </button>
        </div>
        <button 
          className="remove-btn"
          onClick={() => removeFromCart(item.id)}
          style={{
            padding: '0.5rem 1rem',
            background: '#dc3545',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '5px'
          }}
        >
          <FaTrash /> Remove
        </button>
      </div>
    </div>
  );
};

export default CartItem;