import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa';
import { useCart } from '../context/CartContext';
import axios from 'axios';

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [categoryName, setCategoryName] = useState('');

  // Handle both MongoDB _id and frontend id
  const productId = product._id || product.id;

  // Memoize loadCategoryName to prevent unnecessary re-renders
  const loadCategoryName = useCallback(async () => {
    if (!product.category) return;
    
    try {
      const res = await axios.get(`http://localhost:5000/api/categories/${product.category}`);
      setCategoryName(res.data.data?.name || '');
    } catch (err) {
      console.error('Failed to load category:', err);
    }
  }, [product.category]);

  useEffect(() => {
    loadCategoryName();
  }, [loadCategoryName]);

  const renderRating = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating || 4.5);
    const hasHalfStar = (rating || 4.5) % 1 !== 0;

    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        stars.push(<FaStar key={i} className="star filled" />);
      } else if (i === fullStars + 1 && hasHalfStar) {
        stars.push(<FaStarHalfAlt key={i} className="star half-filled" />);
      } else {
        stars.push(<FaRegStar key={i} className="star" />);
      }
    }
    return stars;
  };

  const handleAddToCart = (e) => {
    e.stopPropagation();
    addToCart(product);
    alert(`${product.name} added to cart!`);
  };

  const handleViewDetails = () => {
    navigate(`/product/${productId}`);
  };

  return (
    <div className="product-card" onClick={handleViewDetails}>
      <div className="product-image">
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name} />
        ) : (
          <div className="image-placeholder">📷</div>
        )}
      </div>
      
      <div className="product-details">
        <h3 className="product-name">{product.name}</h3>
        
        {/* CATEGORY BADGE */}
        {categoryName && (
          <span className="product-category-badge">
            {categoryName}
            {product.subcategory && (
              <span className="product-subcategory-badge">{product.subcategory}</span>
            )}
          </span>
        )}
        
        <div className="product-rating">
          <div className="stars">{renderRating(product.rating)}</div>
          <span className="reviews">({product.reviews || 0} reviews)</span>
        </div>
        
        <p className="product-price">Rs. {product.price?.toLocaleString()}.00</p>
        
        <div className="product-actions">
          <button className="btn-view" onClick={handleViewDetails}>
            Check it out
          </button>
          <button className="btn-add-to-cart" onClick={handleAddToCart}>
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;