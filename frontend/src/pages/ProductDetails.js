import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaStar, FaStarHalfAlt, FaRegStar, FaSpinner } from 'react-icons/fa';
import { useProducts } from '../context/ProductContext';
import { useCart } from '../context/CartContext';
import axios from 'axios';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getProductById, loading: productsLoading } = useProducts();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [categoryName, setCategoryName] = useState('');

  useEffect(() => {
    const productData = getProductById(id);
    setProduct(productData);
    
    // Load category name
    if (productData?.category) {
      loadCategoryName(productData.category);
    }
  }, [id, getProductById]);

  const loadCategoryName = async (categoryId) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/categories/${categoryId}`);
      setCategoryName(res.data.data?.name || '');
    } catch (err) {
      console.error('Failed to load category:', err);
    }
  };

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

  const handleAddToCart = () => {
    addToCart(product);
    alert(`${product.name} added to cart!`);
  };

  const handleBuyNow = () => {
    addToCart(product);
    navigate('/cart');
  };

  if (productsLoading) {
    return (
      <div className="page-container">
        <div className="container text-center py-5">
          <FaSpinner className="spinner-large" />
          <p>Loading product details...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="page-container">
        <div className="container text-center py-5">
          <h2>Product not found</h2>
          <button className="btn-primary" onClick={() => navigate('/our-products')}>
            Back to Products
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="container">
        <button className="back-btn" onClick={() => navigate(-1)}>
          ← Back
        </button>

        <div className="product-detail">
          <div className="product-detail-image">
            {product.imageUrl ? (
              <img src={product.imageUrl} alt={product.name} />
            ) : (
              <div className="image-placeholder-large">📷</div>
            )}
          </div>

          <div className="product-detail-info">
            <h1 className="product-detail-title">{product.name}</h1>

            <div className="product-detail-rating">
              <div className="stars">{renderRating(product.rating)}</div>
              <span className="reviews">({product.reviews || 0} reviews)</span>
            </div>

            <p className="product-detail-price">Rs. {product.price?.toLocaleString()}.00</p>
            
            {/* Category Display */}
            <div className="product-detail-categories">
              {categoryName && (
                <span className="category-badge">
                  {categoryName}
                </span>
              )}
              {product.subcategory && (
                <span className="subcategory-badge">
                  {product.subcategory}
                </span>
              )}
            </div>
            
            <p className="product-detail-description">{product.description}</p>

            <div className="product-detail-actions">
              <button className="btn-add-to-cart-large" onClick={handleAddToCart}>
                Add to Cart
              </button>
              <button className="btn-buy-now" onClick={handleBuyNow}>
                Buy Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;