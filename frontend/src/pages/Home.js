import React from 'react';
import { Link } from 'react-router-dom';
import { useProducts } from '../context/ProductContext'; // ADD THIS
import { FaSpinner } from 'react-icons/fa';

const Home = () => {
  const { products, loading } = useProducts(); // USE CONTEXT
  const featuredProducts = products.slice(0, 6);

  if (loading) {
    return (
      <div className="page-container">
        <div className="container text-center py-5">
          <FaSpinner className="spinner-large" />
          <p>Loading products...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="hero-section" style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        padding: '4rem 0',
        textAlign: 'center'
      }}>
        <div className="container">
          <h1 style={{ fontSize: '2.5rem', marginBottom: '1.5rem' }}>
            Welcome to Hog-Tie
          </h1>
          <p style={{
            fontSize: '1.3rem',
            fontStyle: 'italic',
            maxWidth: '800px',
            margin: '0 auto 2rem'
          }}>
            "Gifting is an Art. A tradition that tells stories of relationships defined and bonds strengthened."
          </p>
          <Link to="/our-products" style={{
            background: 'white',
            color: '#764ba2',
            padding: '0.75rem 2rem',
            borderRadius: '50px',
            textDecoration: 'none',
            fontWeight: '600'
          }}>
            Shop Now
          </Link>
        </div>
      </div>
      
      <div className="container mt-5">
        <h2 className="text-center mb-4">Featured Products</h2>
        <div className="products-grid" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '2rem'
        }}>
          {featuredProducts.map(product => (
            <div key={product._id} style={{
              background: 'white',
              borderRadius: '8px',
              overflow: 'hidden',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
            }}>
              <Link to={`/product/${product._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                <div style={{
                  height: '200px',
                  background: '#f0f0f0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {product.imageUrl ? (
                    <img src={product.imageUrl} alt={product.name} style={{ maxWidth: '100%', maxHeight: '100%' }} />
                  ) : (
                    <div style={{ fontSize: '3rem' }}>📷</div>
                  )}
                </div>
                <div style={{ padding: '1.5rem' }}>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>{product.name}</h3>
                  <p style={{
                    fontSize: '1.2rem',
                    fontWeight: 'bold',
                    color: '#28a745'
                  }}>
                    Rs. {product.price?.toLocaleString()}.00
                  </p>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Home;