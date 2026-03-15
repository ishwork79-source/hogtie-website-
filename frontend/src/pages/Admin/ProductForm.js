import axios from 'axios';
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchProduct } from '../../services/api';
import { useProducts } from '../../context/ProductContext';
import { FaSpinner, FaSyncAlt } from 'react-icons/fa';
import AdminLayout from '../../components/AdminLayout';

const ProductForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshProducts } = useProducts();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  
  // Categories state
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  
  // Filters state
  const [filters, setFilters] = useState([]);
  const [loadingFilters, setLoadingFilters] = useState(true);
  const [selectedFilters, setSelectedFilters] = useState({});
  const [refreshing, setRefreshing] = useState(false);
  
  // Image states
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    category: '',
    subcategory: '',
    description: '',
    imageUrl: '',
    rating: 4.5,
    reviews: 0,
    brand: '',
    color: '',
    material: ''
  });

  // Debug logs
  useEffect(() => {
    console.log('Filters loaded:', filters);
    console.log('Selected filters:', selectedFilters);
  }, [filters, selectedFilters]);

  // Memoize loadProduct to prevent unnecessary re-renders
  const loadProduct = useCallback(async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      const response = await fetchProduct(id);
      setFormData(response.data);
      
      // Load existing filter values if any
      if (response.data.filterValues) {
        const loadedFilters = {};
        Object.entries(response.data.filterValues).forEach(([key, value]) => {
          if (typeof value === 'string' && value.includes(',')) {
            loadedFilters[key] = value.split(',').map(v => v.trim());
          } else {
            loadedFilters[key] = value;
          }
        });
        setSelectedFilters(loadedFilters);
      }
    } catch (err) {
      console.error('Failed to load product:', err);
      setError('Failed to load product data');
    } finally {
      setLoading(false);
    }
  }, [id]);

  // Load categories and filters
  useEffect(() => {
    loadCategories();
    loadFilters();
  }, []);

  // Auto-refresh when page gets focus
  useEffect(() => {
    const handleFocus = () => {
      console.log('Page focused, reloading filters');
      loadFilters();
    };

    window.addEventListener('focus', handleFocus);
    
    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  const loadCategories = async () => {
    try {
      setLoadingCategories(true);
      const res = await axios.get('http://localhost:5000/api/categories');
      setCategories(res.data.data || []);
    } catch (err) {
      console.error('Failed to load categories:', err);
    } finally {
      setLoadingCategories(false);
    }
  };

  const loadFilters = async () => {
    try {
      setLoadingFilters(true);
      const res = await axios.get('http://localhost:5000/api/filters/active');
      setFilters(res.data.data || []);
    } catch (err) {
      console.error('Failed to load filters:', err);
    } finally {
      setLoadingFilters(false);
    }
  };

  const refreshFilters = async () => {
    try {
      setRefreshing(true);
      await loadFilters();
      console.log('Filters refreshed');
    } catch (err) {
      console.error('Failed to refresh filters:', err);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFilterChange = (filterType, option, isChecked) => {
    setSelectedFilters(prev => {
      if (filterType === 'color') {
        // Radio button (single select)
        if (isChecked) {
          return { ...prev, [filterType]: option.value };
        } else {
          const { [filterType]: _, ...rest } = prev;
          return rest;
        }
      } else {
        // Checkbox (multi select)
        const current = prev[filterType] || [];
        const newValues = isChecked 
          ? [...current, option.value]
          : current.filter(v => v !== option.value);
        
        if (newValues.length === 0) {
          const { [filterType]: _, ...rest } = prev;
          return rest;
        }
        return { ...prev, [filterType]: newValues };
      }
    });
  };

  // Image change handler
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.match('image.*')) {
        alert('Please select an image file (PNG, JPG, JPEG, GIF)');
        return;
      }
      
      if (file.size > 5 * 1024 * 1024) {
        alert('File size too large. Maximum 5MB allowed.');
        return;
      }

      setImageFile(file);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
      
      setFormData({
        ...formData,
        imageUrl: ''
      });
    }
  };

  // Submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setSubmitting(true);
      setError(null);
      
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('price', formData.price);
      formDataToSend.append('category', formData.category);
      formDataToSend.append('subcategory', formData.subcategory || '');
      formDataToSend.append('description', formData.description);
      formDataToSend.append('rating', formData.rating);
      formDataToSend.append('reviews', formData.reviews);
      formDataToSend.append('brand', formData.brand);
      formDataToSend.append('color', formData.color);
      formDataToSend.append('material', formData.material);
      
      // Prepare filter values for saving
      const filtersToSave = {};
      Object.entries(selectedFilters).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          filtersToSave[key] = value.join(',');
        } else {
          filtersToSave[key] = value;
        }
      });
      
      console.log('Filters to save:', filtersToSave);
      formDataToSend.append('filterValues', JSON.stringify(filtersToSave));
      
      if (imageFile) {
        formDataToSend.append('image', imageFile);
      } else {
        formDataToSend.append('imageUrl', formData.imageUrl);
      }
      
      // ✅ FIXED: Use adminToken instead of token
      const adminToken = localStorage.getItem('adminToken');
      
      if (id) {
        await axios.put(
          `http://localhost:5000/api/products/${id}`,
          formDataToSend,
          {
            headers: {
              'Content-Type': 'multipart/form-data',
              Authorization: `Bearer ${adminToken}`
            }
          }
        );
        alert('Product updated successfully!');
      } else {
        await axios.post(
          'http://localhost:5000/api/products',
          formDataToSend,
          {
            headers: {
              'Content-Type': 'multipart/form-data',
              Authorization: `Bearer ${adminToken}`
            }
          }
        );
        alert('Product created successfully!');
      }
      
      await refreshProducts();
      navigate('/admin/products');
    } catch (err) {
      console.error('Failed to save product:', err);
      setError('Failed to save product. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <FaSpinner className="spinner-large" />
          <p>Loading product data...</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h1 style={{ marginBottom: '2rem', color: '#333' }}>
          {id ? 'Edit Product' : 'Add New Product'}
        </h1>
        
        {error && (
          <div style={{ 
            background: '#f8d7da', 
            border: '1px solid #f5c6cb', 
            color: '#721c24',
            padding: '1rem',
            borderRadius: '4px',
            marginBottom: '1rem'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ 
          background: 'white', 
          padding: '2rem', 
          borderRadius: '8px', 
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)' 
        }}>
          
          {/* Product Name */}
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
              Product Name *
            </label>
            <input 
              type="text" 
              name="name" 
              value={formData.name} 
              onChange={handleChange} 
              required 
              style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ddd' }} 
            />
          </div>

          {/* Price */}
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
              Price (Rs.) *
            </label>
            <input 
              type="number" 
              name="price" 
              value={formData.price} 
              onChange={handleChange} 
              required 
              min="0"
              style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ddd' }} 
            />
          </div>

          {/* Category Fields */}
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
              Category *
            </label>
            {loadingCategories ? (
              <FaSpinner className="spinner" />
            ) : (
              <>
                <select
                  name="category"
                  value={formData.category || ''}
                  onChange={handleChange}
                  required
                  style={{
                    width: '100%',
                    padding: '0.5rem',
                    borderRadius: '4px',
                    border: '1px solid #ddd',
                    marginBottom: '0.5rem'
                  }}
                >
                  <option value="">Select a category</option>
                  {categories.map(cat => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>

                {formData.category && (
                  <select
                    name="subcategory"
                    value={formData.subcategory || ''}
                    onChange={handleChange}
                    style={{
                      width: '100%',
                      padding: '0.5rem',
                      borderRadius: '4px',
                      border: '1px solid #ddd'
                    }}
                  >
                    <option value="">Select subcategory (optional)</option>
                    {categories
                      .find(c => c._id === formData.category)
                      ?.subcategories?.map(sub => (
                        <option key={sub} value={sub}>{sub}</option>
                      ))}
                  </select>
                )}
              </>
            )}
          </div>

          {/* Description */}
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
              Description *
            </label>
            <textarea 
              name="description" 
              value={formData.description} 
              onChange={handleChange} 
              required 
              rows="4" 
              style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ddd' }}
            ></textarea>
          </div>

          {/* Basic Filter Fields */}
          <div style={{ marginBottom: '1rem' }}>
            <h3 style={{ marginBottom: '0.5rem', fontSize: '1rem', color: '#333' }}>Basic Filters</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.25rem' }}>Brand</label>
                <input
                  type="text"
                  name="brand"
                  value={formData.brand}
                  onChange={handleChange}
                  placeholder="e.g., Sony"
                  style={{ width: '100%', padding: '0.5rem', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.25rem' }}>Color</label>
                <input
                  type="text"
                  name="color"
                  value={formData.color}
                  onChange={handleChange}
                  placeholder="e.g., Red"
                  style={{ width: '100%', padding: '0.5rem', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.25rem' }}>Material</label>
                <input
                  type="text"
                  name="material"
                  value={formData.material}
                  onChange={handleChange}
                  placeholder="e.g., Metal"
                  style={{ width: '100%', padding: '0.5rem', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>
            </div>
          </div>

          {/* Dynamic Filters from Database */}
          {!loadingFilters && (
            <div style={{ marginBottom: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ color: '#333', borderBottom: '1px solid #eee', paddingBottom: '0.5rem', margin: 0 }}>
                  Additional Filters
                </h3>
                <button
                  type="button"
                  onClick={refreshFilters}
                  disabled={refreshing}
                  style={{
                    padding: '0.25rem 0.75rem',
                    background: '#17a2b8',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: refreshing ? 'not-allowed' : 'pointer',
                    fontSize: '0.85rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    opacity: refreshing ? 0.7 : 1
                  }}
                >
                  <FaSyncAlt className={refreshing ? 'spinner' : ''} /> 
                  {refreshing ? 'Refreshing...' : 'Refresh Filters'}
                </button>
              </div>
              
              {filters.length === 0 ? (
                <p style={{ color: '#999', fontStyle: 'italic', textAlign: 'center', padding: '1rem' }}>
                  No additional filters available
                </p>
              ) : (
                filters.map(filter => (
                  <div key={filter._id} style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                      {filter.name}
                    </label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                      {filter.options.map((option, idx) => {
                        const inputId = `${filter.type}_${idx}`;
                        const isChecked = filter.type === 'color'
                          ? selectedFilters[filter.type] === option.value
                          : (selectedFilters[filter.type] || []).includes(option.value);
                        
                        return (
                          <div key={option.value} style={{ marginBottom: '0.5rem', width: '150px' }}>
                            <input
                              type={filter.type === 'color' ? 'radio' : 'checkbox'}
                              id={inputId}
                              name={filter.type}
                              value={option.value}
                              checked={isChecked}
                              onChange={(e) => handleFilterChange(filter.type, option, e.target.checked)}
                              style={{ cursor: 'pointer' }}
                            />
                            <label 
                              htmlFor={inputId} 
                              style={{ marginLeft: '0.5rem', cursor: 'pointer' }}
                            >
                              {option.name}
                            </label>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Image Upload Field */}
          <div style={{ marginBottom: '2rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
              Product Image
            </label>
            
            {imagePreview && (
              <div style={{ marginBottom: '1rem', textAlign: 'center' }}>
                <img 
                  src={imagePreview} 
                  alt="Preview" 
                  style={{ 
                    maxWidth: '200px', 
                    maxHeight: '200px',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    padding: '0.5rem'
                  }} 
                />
              </div>
            )}
            
            <input
              type="file"
              accept="image/png, image/jpeg, image/jpg, image/gif"
              onChange={handleImageChange}
              style={{ width: '100%', padding: '0.5rem' }}
            />
            <small style={{ color: '#666', display: 'block', marginTop: '0.25rem' }}>
              Supported formats: PNG, JPG, JPEG, GIF (Max 5MB)
            </small>
            
            <div style={{ textAlign: 'center', margin: '1rem 0', color: '#999' }}>
              - OR -
            </div>
            
            <label style={{ display: 'block', marginBottom: '0.5rem' }}>
              Image URL
            </label>
            <input 
              type="text" 
              name="imageUrl" 
              value={formData.imageUrl} 
              onChange={handleChange} 
              placeholder="https://example.com/image.jpg"
              style={{ width: '100%', padding: '0.5rem' }} 
              disabled={!!imageFile}
            />
          </div>

          {/* Rating */}
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
              Rating (1-5)
            </label>
            <input 
              type="number" 
              name="rating" 
              value={formData.rating} 
              onChange={handleChange} 
              step="0.1" 
              min="0" 
              max="5" 
              style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ddd' }} 
            />
          </div>

          {/* Reviews Count */}
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
              Reviews Count
            </label>
            <input 
              type="number" 
              name="reviews" 
              value={formData.reviews} 
              onChange={handleChange} 
              min="0"
              style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ddd' }} 
            />
          </div>

          {/* Form Actions */}
          <div style={{ marginTop: '2rem' }}>
            <button 
              type="submit" 
              disabled={submitting}
              style={{ 
                background: submitting ? '#6c757d' : '#007bff', 
                color: 'white', 
                border: 'none', 
                padding: '0.75rem 1.5rem', 
                borderRadius: '4px', 
                cursor: submitting ? 'not-allowed' : 'pointer',
                marginRight: '1rem'
              }}
            >
              {submitting ? 'Saving...' : 'Save Product'}
            </button>
            
            <button 
              type="button" 
              onClick={() => navigate('/admin/products')} 
              style={{ 
                background: '#6c757d', 
                color: 'white', 
                border: 'none', 
                padding: '0.75rem 1.5rem', 
                borderRadius: '4px', 
                cursor: 'pointer' 
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
};

export default ProductForm;