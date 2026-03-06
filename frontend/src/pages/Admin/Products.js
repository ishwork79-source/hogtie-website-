import React, { useEffect, useState, useCallback } from 'react'; // Add useCallback
import { Link } from 'react-router-dom';
import { deleteProduct } from '../../services/api';
import { useProducts } from '../../context/ProductContext';
import { FaEdit, FaTrash, FaPlus } from 'react-icons/fa';
import axios from 'axios';
import AdminLayout from '../../components/AdminLayout';

const AdminProducts = () => {
  const { products, refreshProducts } = useProducts();
  const [categories, setCategories] = useState({});
  const [pageLoading, setPageLoading] = useState(true);

  // Define loadCategories with useCallback
  const loadCategories = useCallback(async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/categories');
      const catMap = {};
      res.data.data.forEach(cat => {
        catMap[cat._id] = cat.name;
      });
      setCategories(catMap);
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  }, []); // Empty dependency as it doesn't depend on anything

  // Wrap refreshProducts if it's not stable from context
  const loadData = useCallback(async () => {
    setPageLoading(true);
    await refreshProducts(); // Assuming refreshProducts is stable
    await loadCategories();
    setPageLoading(false);
  }, [refreshProducts, loadCategories]); // Add dependencies

  // Load both products and categories
  useEffect(() => {
    loadData();
  }, [loadData]); // Use loadData as dependency

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await deleteProduct(id);
        await refreshProducts();
        alert('Product deleted successfully!');
      } catch (err) {
        console.error('Failed to delete product:', err);
        alert('Failed to delete product');
      }
    }
  };

  if (pageLoading) {
    return (
      <AdminLayout>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '50vh',
          flexDirection: 'column',
          gap: '1rem'
        }}>
          <div className="spinner" style={{
            width: '40px',
            height: '40px',
            border: '4px solid #f3f3f3',
            borderTop: '4px solid #007bff',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }}></div>
          <p>Loading products...</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      {/* Keep all your existing JSX exactly as is */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '2rem'
      }}>
        <h1 style={{ color: '#333', margin: 0 }}>Product Management</h1>
        <Link 
          to="/admin/products/new" 
          style={{ 
            background: '#007bff', 
            color: 'white', 
            padding: '0.5rem 1rem', 
            borderRadius: '4px', 
            textDecoration: 'none', 
            display: 'flex', 
            alignItems: 'center',
            gap: '5px'
          }}
        >
          <FaPlus /> Add New Product
        </Link>
      </div>

      {products.length === 0 ? (
        <div style={{ 
          textAlign: 'center', 
          padding: '3rem', 
          background: 'white', 
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <p style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>No products found</p>
          <Link 
            to="/admin/products/new" 
            style={{
              background: '#007bff',
              color: 'white',
              padding: '0.5rem 1rem',
              borderRadius: '4px',
              textDecoration: 'none'
            }}
          >
            Create your first product
          </Link>
        </div>
      ) : (
        <div style={{ 
          background: 'white', 
          borderRadius: '8px', 
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          overflow: 'auto'
        }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ 
                background: '#f8f9fa', 
                borderBottom: '2px solid #dee2e6'
              }}>
                <th style={{ padding: '1rem', textAlign: 'left' }}>Image</th>
                <th style={{ padding: '1rem', textAlign: 'left' }}>Name</th>
                <th style={{ padding: '1rem', textAlign: 'left' }}>Category</th>
                <th style={{ padding: '1rem', textAlign: 'left' }}>Price</th>
                <th style={{ padding: '1rem', textAlign: 'left' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p._id} style={{ borderBottom: '1px solid #dee2e6' }}>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ 
                      width: '50px', 
                      height: '50px', 
                      background: '#f0f0f0', 
                      borderRadius: '4px',
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center' 
                    }}>
                      {p.imageUrl ? (
                        <img src={p.imageUrl} alt={p.name} style={{ maxWidth: '100%', maxHeight: '100%' }} />
                      ) : (
                        '📷'
                      )}
                    </div>
                  </td>
                  <td style={{ padding: '1rem' }}>{p.name}</td>
                  <td style={{ padding: '1rem' }}>
                    {categories[p.category] || 'Uncategorized'}
                    {p.subcategory && (
                      <span style={{ 
                        fontSize: '0.8rem', 
                        color: '#666', 
                        display: 'block',
                        marginTop: '0.25rem'
                      }}>
                        {p.subcategory}
                      </span>
                    )}
                  </td>
                  <td style={{ padding: '1rem', fontWeight: 'bold' }}>
                    Rs. {p.price?.toLocaleString()}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <Link 
                      to={`/admin/products/edit/${p._id}`} 
                      style={{ 
                        marginRight: '1rem', 
                        color: '#007bff',
                        textDecoration: 'none'
                      }}
                    >
                      <FaEdit /> Edit
                    </Link>
                    <button 
                      onClick={() => handleDelete(p._id)} 
                      style={{ 
                        background: 'none', 
                        border: 'none', 
                        color: '#dc3545', 
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem'
                      }}
                    >
                      <FaTrash /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminProducts;