import React from 'react';
import { useCart } from '../context/CartContext';
import { FaTrash, FaPlus, FaMinus } from 'react-icons/fa';

const CartItem = ({ item }) => {
  const { updateQuantity, removeFromCart } = useCart();

  console.log('🔄 Rendering CartItem:', item);

  const handleIncrement = () => {
    updateQuantity(item.id, item.quantity + 1);
  };

  const handleDecrement = () => {
    if (item.quantity > 1) {
      updateQuantity(item.id, item.quantity - 1);
    }
  };

  return (
    <div className="cart-item">
      <div className="cart-item-image">
        {item.imageUrl ? (
          <img src={item.imageUrl} alt={item.name} />
        ) : (
          <div className="image-placeholder-small">📷</div>
        )}
      </div>
      
      <div className="cart-item-details">
        <h4>{item.name}</h4>
        <p className="cart-item-price">Rs. {item.price.toLocaleString()}</p>
      </div>
      
      <div className="cart-item-quantity">
        <button 
          className="quantity-btn minus" 
          onClick={handleDecrement}
          disabled={item.quantity <= 1}
        >
          <FaMinus />
        </button>
        <span className="quantity-value">{item.quantity}</span>
        <button 
          className="quantity-btn plus" 
          onClick={handleIncrement}
        >
          <FaPlus />
        </button>
      </div>
      
      <div className="cart-item-total">
        Rs. {(item.price * item.quantity).toLocaleString()}
      </div>
      
      <button className="remove-btn" onClick={() => removeFromCart(item.id)}>
        <FaTrash /> Remove
      </button>
    </div>
  );
};

export default CartItem;