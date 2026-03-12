import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaPlus, FaEdit, FaTrash, FaSpinner, FaEye, FaEyeSlash, FaSyncAlt } from 'react-icons/fa';
import axios from 'axios';
import AdminLayout from '../../components/AdminLayout';

const AdminFilters = () => {
  const [filters, setFilters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    loadFilters();
  }, []);

  const loadFilters = async () => {
    try {
      setLoading(true);
      // ✅ FIXED: Use adminToken instead of token
      const adminToken = localStorage.getItem('adminToken');
      const res = await axios.get('http://localhost:5000/api/filters', {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      console.log('Filters loaded:', res.data);
      setFilters(res.data.data || []);
    } catch (err) {
      console.error('Failed to load filters:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this filter?')) return;
    
    try {
      // ✅ FIXED: Use adminToken instead of token
      const adminToken = localStorage.getItem('adminToken');
      await axios.delete(`http://localhost:5000/api/filters/${id}`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      loadFilters();
      alert('Filter deleted successfully!');
    } catch (err) {
      alert('Failed to delete filter');
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    try {
      // ✅ FIXED: Use adminToken instead of token
      const adminToken = localStorage.getItem('adminToken');
      await axios.put(`http://localhost:5000/api/filters/${id}`, 
        { isActive: !currentStatus },
        { headers: { Authorization: `Bearer ${adminToken}` } }
      );
      loadFilters();
    } catch (err) {
      alert('Failed to update filter status');
    }
  };

  // Auto-detect filter options from products
  const syncFiltersWithProducts = async () => {
    try {
      setSyncing(true);
      // ✅ FIXED: Use adminToken instead of token
      const adminToken = localStorage.getItem('adminToken');
      
      // Get all products
      const productsRes = await axios.get('http://localhost:5000/api/products');
      const products = productsRes.data.data || [];
      
      // Extract unique values
      const materials = [...new Set(products.map(p => p.material).filter(Boolean))];
      const colors = [...new Set(products.map(p => p.color).filter(Boolean))];
      const brands = [...new Set(products.map(p => p.brand).filter(Boolean))];
      
      console.log('Found in products:', { materials, colors, brands });
      
      // Update or create filters
      const updates = [];
      
      if (materials.length > 0) {
        updates.push(
          axios.post('http://localhost:5000/api/filters/sync', {
            name: 'Material',
            type: 'material',
            options: materials.map(m => ({ name: m, value: m.toLowerCase() }))
          }, { headers: { Authorization: `Bearer ${adminToken}` } })
        );
      }
      
      if (colors.length > 0) {
        updates.push(
          axios.post('http://localhost:5000/api/filters/sync', {
            name: 'Color',
            type: 'color',
            options: colors.map(c => ({ name: c, value: c.toLowerCase() }))
          }, { headers: { Authorization: `Bearer ${adminToken}` } })
        );
      }
      
      if (brands.length > 0) {
        updates.push(
          axios.post('http://localhost:5000/api/filters/sync', {
            name: 'Brand',
            type: 'brand',
            options: brands.map(b => ({ name: b, value: b.toLowerCase() }))
          }, { headers: { Authorization: `Bearer ${adminToken}` } })
        );
      }
      
      await Promise.all(updates);
      alert('Filters synced with products!');
      loadFilters();
    } catch (err) {
      console.error('Failed to sync filters:', err);
      alert('Failed to sync filters');
    } finally {
      setSyncing(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <FaSpinner className="spinner" style={{ fontSize: '2rem', color: '#007bff' }} />
          <p>Loading filters...</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ color: '#333', margin: 0 }}>Filter Management</h1>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button
            onClick={syncFiltersWithProducts}
            disabled={syncing}
            style={{
              background: '#17a2b8',
              color: 'white',
              border: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '4px',
              cursor: syncing ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              opacity: syncing ? 0.7 : 1
            }}
          >
            <FaSyncAlt className={syncing ? 'spinner' : ''} /> 
            {syncing ? 'Syncing...' : 'Sync with Products'}
          </button>
          <Link
            to="/admin/filters/new"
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
            <FaPlus /> Add New Filter
          </Link>
        </div>
      </div>

      {/* Rest of your JSX remains exactly the same */}
      {filters.length === 0 ? (
        <div style={{ 
          textAlign: 'center', 
          padding: '3rem', 
          background: 'white', 
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <p style={{ marginBottom: '1rem' }}>No filters found</p>
          <button
            onClick={syncFiltersWithProducts}
            style={{
              background: '#17a2b8',
              color: 'white',
              border: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '4px',
              cursor: 'pointer',
              marginRight: '1rem'
            }}
          >
            Auto-detect from Products
          </button>
          <Link
            to="/admin/filters/new"
            style={{
              background: '#007bff',
              color: 'white',
              padding: '0.5rem 1rem',
              borderRadius: '4px',
              textDecoration: 'none'
            }}
          >
            Create manually
          </Link>
        </div>
      ) : (
        <div style={{ background: 'white', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', overflow: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                <th style={{ padding: '1rem', textAlign: 'left' }}>Filter Name</th>
                <th style={{ padding: '1rem', textAlign: 'left' }}>Type</th>
                <th style={{ padding: '1rem', textAlign: 'center' }}>Options</th>
                <th style={{ padding: '1rem', textAlign: 'center' }}>Status</th>
                <th style={{ padding: '1rem', textAlign: 'center' }}>Order</th>
                <th style={{ padding: '1rem', textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filters.map(filter => (
                <tr key={filter._id} style={{ borderBottom: '1px solid #dee2e6' }}>
                  <td style={{ padding: '1rem', fontWeight: '500' }}>{filter.name}</td>
                  <td style={{ padding: '1rem', color: '#666' }}>
                    <span style={{
                      background: '#e9ecef',
                      padding: '0.25rem 0.5rem',
                      borderRadius: '4px',
                      textTransform: 'capitalize'
                    }}>
                      {filter.type}
                    </span>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <span style={{
                      background: '#007bff',
                      color: 'white',
                      padding: '0.25rem 0.5rem',
                      borderRadius: '4px',
                      fontSize: '0.8rem'
                    }}>
                      {filter.options?.length || 0} options
                    </span>
                    <button
                      onClick={() => {/* View options modal */}}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#007bff',
                        marginLeft: '0.5rem',
                        cursor: 'pointer',
                        fontSize: '0.9rem'
                      }}
                    >
                      View
                    </button>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <button
                      onClick={() => toggleStatus(filter._id, filter.isActive)}
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: filter.isActive ? '#28a745' : '#dc3545',
                        fontSize: '1.2rem'
                      }}
                      title={filter.isActive ? 'Active' : 'Inactive'}
                    >
                      {filter.isActive ? <FaEye /> : <FaEyeSlash />}
                    </button>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    {filter.displayOrder || 0}
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <Link
                      to={`/admin/filters/edit/${filter._id}`}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#007bff',
                        cursor: 'pointer',
                        marginRight: '1rem',
                        fontSize: '1.1rem'
                      }}
                      title="Edit"
                    >
                      <FaEdit />
                    </Link>
                    <button
                      onClick={() => handleDelete(filter._id)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#dc3545',
                        cursor: 'pointer',
                        fontSize: '1.1rem'
                      }}
                      title="Delete"
                    >
                      <FaTrash />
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

export default AdminFilters;