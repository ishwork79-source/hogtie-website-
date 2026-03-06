import React, { createContext, useState, useContext, useEffect, useRef } from 'react';
import { useAuth } from './AuthContext';
import { fetchCart, addToCart as apiAddToCart, updateCartItem, removeFromCart as apiRemoveFromCart, clearCart as apiClearCart, mergeCart } from '../services/api';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [cartTotal, setCartTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const { user, isAuthenticated } = useAuth();
  const updateTimeout = useRef(null);
  const previousAuthState = useRef({ isAuthenticated: false, userId: null });

  // Calculate totals whenever cartItems change
  useEffect(() => {
    console.log('🛒 Calculating cart totals from items:', cartItems);
    
    const count = cartItems.reduce((total, item) => {
      return total + (item.quantity || 0);
    }, 0);
    
    const total = cartItems.reduce((sum, item) => {
      const price = Number(item.price) || 0;
      const qty = item.quantity || 0;
      const itemTotal = price * qty;
      console.log(`🛒 Item: ${item.name}, Price: ${price}, Qty: ${qty}, Subtotal: ${itemTotal}`);
      return sum + itemTotal;
    }, 0);
    
    console.log('🛒 Cart count:', count);
    console.log('🛒 Cart total:', total);
    
    setCartCount(count);
    setCartTotal(total);
  }, [cartItems]);

  // Load cart when authentication state changes
  useEffect(() => {
    const loadCartForUser = async () => {
      const currentAuth = { isAuthenticated, userId: user?._id };
      if (previousAuthState.current.isAuthenticated === isAuthenticated && 
          previousAuthState.current.userId === user?._id) {
        return;
      }
      previousAuthState.current = currentAuth;

      if (isAuthenticated && user) {
        console.log('🔍 Loading cart for logged-in user:', user._id);
        setLoading(true);
        try {
          const response = await fetchCart();
          console.log('🔍 Cart loaded from DB:', response.data);
          
          if (response.data && response.data.items) {
            const items = response.data.items.map(item => ({
              id: item.product._id,
              _id: item.product._id,
              name: item.product.name,
              price: Number(item.product.price),
              imageUrl: item.product.imageUrl,
              quantity: item.quantity
            }));
            setCartItems(items);
          }
        } catch (error) {
          console.error('Failed to load cart from database:', error);
          setCartItems([]);
        } finally {
          setLoading(false);
        }
      } else {
        console.log('🔍 Loading cart from localStorage for guest');
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
          try {
            const items = JSON.parse(savedCart).map(item => ({
              ...item,
              price: Number(item.price)
            }));
            setCartItems(items);
          } catch (e) {
            setCartItems([]);
          }
        } else {
          setCartItems([]);
        }
      }
    };

    loadCartForUser();
  }, [isAuthenticated, user]);

  // Merge guest cart with user cart after login
  useEffect(() => {
    const mergeGuestCart = async () => {
      if (isAuthenticated && user) {
        const guestCart = localStorage.getItem('cart');
        if (guestCart) {
          const guestItems = JSON.parse(guestCart);
          if (guestItems.length > 0) {
            console.log('🔍 Merging guest cart with user cart:', guestItems);
            try {
              const itemsToMerge = guestItems.map(item => ({
                productId: item.id || item._id,
                quantity: item.quantity
              }));
              
              const response = await mergeCart(itemsToMerge);
              if (response.data && response.data.items) {
                const items = response.data.items.map(item => ({
                  id: item.product._id,
                  _id: item.product._id,
                  name: item.product.name,
                  price: Number(item.product.price),
                  imageUrl: item.product.imageUrl,
                  quantity: item.quantity
                }));
                setCartItems(items);
              }
              localStorage.removeItem('cart');
            } catch (error) {
              console.error('Failed to merge cart:', error);
            }
          }
        }
      }
    };

    mergeGuestCart();
  }, [isAuthenticated, user]);

  // Update localStorage for guests
  useEffect(() => {
    if (!isAuthenticated) {
      if (updateTimeout.current) {
        clearTimeout(updateTimeout.current);
      }
      updateTimeout.current = setTimeout(() => {
        console.log('🔍 Saving guest cart to localStorage');
        localStorage.setItem('cart', JSON.stringify(cartItems));
      }, 500);
    }
  }, [cartItems, isAuthenticated]);

  // FIXED: addToCart function
  const addToCart = async (product, quantity = 1) => {
    console.log('🔍 Adding to cart:', product.name, quantity);
    console.log('🔍 Product ID from product:', product._id || product.id);
    
    const price = Number(product.price);
    // Get the correct product ID (MongoDB uses _id)
    const productId = product._id || product.id;
    
    setCartItems(prevItems => {
      // Check if this product already exists in cart by ID
      const existingItem = prevItems.find(item => item.id === productId);
      
      if (existingItem) {
        // Same product - increase quantity
        console.log('🔍 Same product found, increasing quantity from', existingItem.quantity, 'to', existingItem.quantity + quantity);
        return prevItems.map(item =>
          item.id === productId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        // Different product - add as new item
        console.log('🔍 New product, adding to cart with quantity', quantity);
        return [...prevItems, { 
          id: productId,
          _id: productId,
          name: product.name,
          price: price,
          imageUrl: product.imageUrl || '',
          quantity: quantity 
        }];
      }
    });

    if (isAuthenticated && user) {
      try {
        await apiAddToCart(productId, quantity);
        console.log('🔍 Cart synced with database');
      } catch (error) {
        console.error('Failed to sync add to cart:', error);
      }
    }
  };

  const removeFromCart = async (productId) => {
    console.log('🔍 Removing from cart:', productId);
    
    setCartItems(prevItems => prevItems.filter(item => item.id !== productId));

    if (isAuthenticated && user) {
      try {
        await apiRemoveFromCart(productId);
        console.log('🔍 Remove synced with database');
      } catch (error) {
        console.error('Failed to sync remove from cart:', error);
      }
    }
  };

  const updateQuantity = async (productId, newQuantity) => {
    if (newQuantity < 1) {
      removeFromCart(productId);
      return;
    }
    
    console.log('🔍 Updating quantity:', productId, newQuantity);
    
    setCartItems(prevItems =>
      prevItems.map(item =>
        item.id === productId ? { ...item, quantity: newQuantity } : item
      )
    );

    if (isAuthenticated && user) {
      try {
        await updateCartItem(productId, newQuantity);
        console.log('🔍 Update synced with database');
      } catch (error) {
        console.error('Failed to sync quantity update:', error);
      }
    }
  };

  const clearCart = async () => {
    console.log('🔍 Clearing cart');
    
    setCartItems([]);

    if (isAuthenticated && user) {
      try {
        await apiClearCart();
        console.log('🔍 Clear synced with database');
      } catch (error) {
        console.error('Failed to sync clear cart:', error);
      }
    }

    if (!isAuthenticated) {
      localStorage.removeItem('cart');
    }
  };

  const value = {
    cartItems,
    cartCount,
    cartTotal,
    loading,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};