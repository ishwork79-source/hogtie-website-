import React, { useState, useEffect, useCallback } from 'react'; // Add useCallback
import { useParams, useNavigate } from 'react-router-dom';
import { FaPlus, FaTrash, FaSave, FaSpinner } from 'react-icons/fa';
import axios from 'axios';
import AdminLayout from '../../components/AdminLayout';

const FilterForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    type: 'custom',
    options: [],
    isActive: true,
    displayOrder: 0
  });

  const [newOption, setNewOption] = useState('');

  // Wrap loadFilter in useCallback
  const loadFilter = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await axios.get(`http://localhost:5000/api/filters/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFormData(res.data.data);
    } catch (err) {
      setError('Failed to load filter');
    } finally {
      setLoading(false);
    }
  }, [id]); // Add id as dependency

  useEffect(() => {
    if (id) {
      loadFilter();
    }
  }, [id, loadFilter]); // Now loadFilter is a stable dependency

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleAddOption = () => {
    if (!newOption.trim()) return;
    
    // Create a URL-friendly value from the name
    const value = newOption.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '_');
    
    setFormData({
      ...formData,
      options: [...formData.options, { name: newOption, value }]
    });
    setNewOption('');
  };

  const handleRemoveOption = (index) => {
    setFormData({
      ...formData,
      options: formData.options.filter((_, i) => i !== index)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setSubmitting(true);
      setError('');
      
      const token = localStorage.getItem('token');
      
      if (id) {
        await axios.put(`http://localhost:5000/api/filters/${id}`, formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        alert('Filter updated successfully!');
      } else {
        await axios.post('http://localhost:5000/api/filters', formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        alert('Filter created successfully!');
      }
      
      navigate('/admin/filters');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save filter');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <FaSpinner className="spinner" style={{ fontSize: '2rem', color: '#007bff' }} />
          <p>Loading filter...</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <h1 style={{ marginBottom: '2rem', color: '#333' }}>
          {id ? 'Edit Filter' : 'Add New Filter'}
        </h1>

        {error && (
          <div style={{
            background: '#f8d7da',
            color: '#721c24',
            padding: '1rem',
            borderRadius: '4px',
            marginBottom: '1rem'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ background: 'white', padding: '2rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          {/* Rest of your form JSX remains exactly the same */}
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
              Filter Name *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              style={{
                width: '100%',
                padding: '0.5rem',
                border: '1px solid #ddd',
                borderRadius: '4px'
              }}
              placeholder="e.g., Color, Material, Brand"
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
              Filter Type
            </label>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              style={{
                width: '100%',
                padding: '0.5rem',
                border: '1px solid #ddd',
                borderRadius: '4px'
              }}
            >
              <option value="color">Color</option>
              <option value="material">Material</option>
              <option value="brand">Brand</option>
              <option value="price">Price Range</option>
              <option value="size">Size</option>
              <option value="custom">Custom</option>
            </select>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
              Display Order
            </label>
            <input
              type="number"
              name="displayOrder"
              value={formData.displayOrder}
              onChange={handleChange}
              style={{
                width: '100px',
                padding: '0.5rem',
                border: '1px solid #ddd',
                borderRadius: '4px'
              }}
              min="0"
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              />
              <span>Active (visible to users)</span>
            </label>
          </div>

          <div style={{ marginBottom: '2rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
              Filter Options
            </label>
            
            {/* Options List */}
            <div style={{ marginBottom: '1rem' }}>
              {formData.options.map((option, index) => (
                <div
                  key={index}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.5rem',
                    background: '#f8f9fa',
                    borderRadius: '4px',
                    marginBottom: '0.5rem'
                  }}
                >
                  <div>
                    <span style={{ fontWeight: '500' }}>{option.name}</span>
                    <span style={{ fontSize: '0.8rem', color: '#666', marginLeft: '0.5rem' }}>
                      ({option.value})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveOption(index)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#dc3545',
                      cursor: 'pointer'
                    }}
                  >
                    <FaTrash />
                  </button>
                </div>
              ))}
            </div>

            {/* Add New Option */}
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                type="text"
                value={newOption}
                onChange={(e) => setNewOption(e.target.value)}
                placeholder="Enter option name"
                style={{
                  flex: 1,
                  padding: '0.5rem',
                  border: '1px solid #ddd',
                  borderRadius: '4px'
                }}
              />
              <button
                type="button"
                onClick={handleAddOption}
                style={{
                  padding: '0.5rem 1rem',
                  background: '#28a745',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px'
                }}
              >
                <FaPlus /> Add
              </button>
            </div>
            <small style={{ color: '#666', display: 'block', marginTop: '0.25rem' }}>
              Values will be automatically converted to URL-friendly format (spaces become underscores)
            </small>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={() => navigate('/admin/filters')}
              style={{
                padding: '0.5rem 1rem',
                background: '#6c757d',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              style={{
                padding: '0.5rem 1rem',
                background: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: submitting ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              {submitting ? <FaSpinner className="spinner" /> : <FaSave />}
              {submitting ? 'Saving...' : 'Save Filter'}
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
};

export default FilterForm;