import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { fetchCart, addToCart as apiAddToCart, updateCartItem, removeFromCart as apiRemoveFromCart, clearCart as apiClearCart, mergeCart } from '../services/api';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [cartTotal, setCartTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [updateTrigger, setUpdateTrigger] = useState(0); // Force update counter
  const { user, isAuthenticated } = useAuth();

  // Force UI update function
  const forceUpdate = useCallback(() => {
    setUpdateTrigger(prev => prev + 1);
  }, []);

  // Calculate totals
  useEffect(() => {
    const count = cartItems.reduce((total, item) => total + (item.quantity || 0), 0);
    const total = cartItems.reduce((sum, item) => sum + (Number(item.price) * (item.quantity || 0)), 0);
    setCartCount(count);
    setCartTotal(total);
    console.log('📊 UI Updated - Cart items:', cartItems.length, 'Count:', count);
  }, [cartItems, updateTrigger]); // Re-run when updateTrigger changes

 // Load cart from database
const loadCartFromDB = useCallback(async () => {
  try {
    console.log('📥 Loading cart from DB...');
    const response = await fetchCart();
    console.log('📦 Raw response:', response); // Debug log
    
    // ✅ FIXED: Check the correct path to items
    if (response && response.data && response.data.items) {
      const items = response.data.items.map(item => ({
        id: item.product._id,
        _id: item.product._id,
        name: item.product.name,
        price: Number(item.product.price),
        imageUrl: item.product.imageUrl,
        quantity: item.quantity
      }));
      console.log('✅ Loaded', items.length, 'items from DB');
      setCartItems(items);
      // Force UI update
      setTimeout(() => forceUpdate(), 100);
    } else if (response && response.items) {
      // Alternative structure if API returns items directly
      const items = response.items.map(item => ({
        id: item.product._id,
        _id: item.product._id,
        name: item.product.name,
        price: Number(item.product.price),
        imageUrl: item.product.imageUrl,
        quantity: item.quantity
      }));
      console.log('✅ Loaded', items.length, 'items from DB (alternative format)');
      setCartItems(items);
      setTimeout(() => forceUpdate(), 100);
    } else {
      console.log('📭 No items in cart response');
      setCartItems([]);
    }
  } catch (error) {
    console.error('❌ Failed to load cart:', error);
    setCartItems([]);
  }
}, [forceUpdate]);;

  // Handle auth changes
  useEffect(() => {
    const handleAuthChange = async () => {
      console.log('🔄 Auth changed - isAuthenticated:', isAuthenticated);
      
      if (isAuthenticated && user) {
        setLoading(true);
        
        try {
          // Check for guest cart
          const guestCart = localStorage.getItem('cart');
          console.log('📦 Guest cart:', guestCart);
          
          if (guestCart && guestCart !== '[]') {
            const guestItems = JSON.parse(guestCart);
            console.log('🔄 Merging', guestItems.length, 'items');
            
            const itemsToMerge = guestItems.map(item => ({
              productId: item.id || item._id,
              quantity: item.quantity
            }));
            
            await mergeCart(itemsToMerge);
            localStorage.removeItem('cart');
            console.log('✅ Merge complete');
          }
          
          // Load cart from DB
          await loadCartFromDB();
          
        } catch (error) {
          console.error('❌ Error:', error);
        } finally {
          setLoading(false);
        }
      } else {
        // Load from localStorage
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
          try {
            const items = JSON.parse(savedCart);
            console.log('📦 Loaded', items.length, 'items from localStorage');
            setCartItems(items);
            forceUpdate();
          } catch (e) {
            setCartItems([]);
          }
        } else {
          setCartItems([]);
        }
      }
    };
    
    handleAuthChange();
  }, [isAuthenticated, user, loadCartFromDB, forceUpdate]);

  // Save to localStorage for guests
  useEffect(() => {
    if (!isAuthenticated) {
      console.log('💾 Saving to localStorage:', cartItems.length, 'items');
      localStorage.setItem('cart', JSON.stringify(cartItems));
    }
  }, [cartItems, isAuthenticated]);

  const addToCart = async (product, quantity = 1) => {
    console.log('➕ Adding to cart:', product.name);
    const productId = product._id || product.id;
    
    // Update local state
    setCartItems(prev => {
      const exists = prev.find(item => item.id === productId);
      let newItems;
      if (exists) {
        newItems = prev.map(item => 
          item.id === productId 
            ? { ...item, quantity: item.quantity + quantity } 
            : item
        );
      } else {
        newItems = [...prev, { 
          id: productId, 
          _id: productId, 
          name: product.name, 
          price: Number(product.price), 
          imageUrl: product.imageUrl || '', 
          quantity 
        }];
      }
      return newItems;
    });

    // Force UI update
    setTimeout(() => forceUpdate(), 50);

    // Sync with DB
    if (isAuthenticated) {
      try {
        await apiAddToCart(productId, quantity);
        // Reload from DB to ensure sync
        setTimeout(() => loadCartFromDB(), 100);
      } catch (e) { 
        console.error(e); 
      }
    }
  };

  const removeFromCart = async (productId) => {
    setCartItems(prev => prev.filter(item => item.id !== productId));
    forceUpdate();

    if (isAuthenticated) {
      try {
        await apiRemoveFromCart(productId);
        loadCartFromDB();
      } catch (e) { 
        console.error(e); 
      }
    }
  };

  const updateQuantity = async (productId, newQuantity) => {
    if (newQuantity < 1) return removeFromCart(productId);
    
    setCartItems(prev =>
      prev.map(item =>
        item.id === productId ? { ...item, quantity: newQuantity } : item
      )
    );
    forceUpdate();

    if (isAuthenticated) {
      try {
        await updateCartItem(productId, newQuantity);
        loadCartFromDB();
      } catch (e) { 
        console.error(e); 
      }
    }
  };

  const clearCart = async () => {
    setCartItems([]);
    localStorage.removeItem('cart');
    forceUpdate();
    
    if (isAuthenticated) {
      try {
        await apiClearCart();
      } catch (e) { 
        console.error(e); 
      }
    }
  };

  // Debug: Log cart state whenever it changes
  useEffect(() => {
    console.log('🔍 Cart State Updated:', {
      items: cartItems.length,
      count: cartCount,
      total: cartTotal,
      timestamp: new Date().toLocaleTimeString()
    });
  }, [cartItems, cartCount, cartTotal]);

  return (
    <CartContext.Provider value={{ 
      cartItems, 
      cartCount, 
      cartTotal, 
      loading, 
      addToCart, 
      removeFromCart, 
      updateQuantity, 
      clearCart,
      forceUpdate // Export for debugging
    }}>
      {children}
    </CartContext.Provider>
  );
};