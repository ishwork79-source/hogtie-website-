import React, { useState, useEffect } from 'react';
import { FaPlus, FaSpinner, FaChevronDown, FaChevronRight, FaTimes, FaEdit, FaTrash, FaSave } from 'react-icons/fa';
import axios from 'axios';
import AdminLayout from '../../components/AdminLayout';

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedCategories, setExpandedCategories] = useState([]);
  
  // Add Category Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: '', subcategories: [] });
  
  // Delete Category Modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [moveToCategory, setMoveToCategory] = useState('');
  
  // Subcategory states
  const [showSubModal, setShowSubModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [newSubcategory, setNewSubcategory] = useState('');
  const [editingSub, setEditingSub] = useState({ categoryId: null, oldName: '', newName: '' });

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/categories', {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('Categories loaded:', res.data);
      setCategories(res.data.data || []);
    } catch (err) {
      console.error('Failed to load categories:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleCategory = (categoryId) => {
    setExpandedCategories(prev =>
      prev.includes(categoryId)
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  // Add Category
  const handleAddCategory = async () => {
    if (!newCategory.name.trim()) {
      alert('Category name is required');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/categories', 
        { name: newCategory.name, subcategories: [] },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setShowAddModal(false);
      setNewCategory({ name: '', subcategories: [] });
      loadCategories();
    } catch (err) {
      alert('Failed to create category');
    }
  };

  // Delete Category
  const handleDeleteClick = (category) => {
    setCategoryToDelete(category);
    setShowDeleteModal(true);
    setMoveToCategory('');
  };

  const handleDeleteCategory = async () => {
    try {
      const token = localStorage.getItem('token');
      
      // If moving products to another category
      const deleteData = moveToCategory ? { moveToCategoryId: moveToCategory } : {};
      
      await axios.delete(`http://localhost:5000/api/categories/${categoryToDelete._id}`, {
        headers: { Authorization: `Bearer ${token}` },
        data: deleteData
      });
      
      setShowDeleteModal(false);
      setCategoryToDelete(null);
      setMoveToCategory('');
      loadCategories();
      alert('Category deleted successfully!');
    } catch (err) {
      alert('Failed to delete category');
    }
  };

  // Add subcategory
  const handleAddSubcategory = async () => {
    if (!newSubcategory.trim() || !selectedCategory) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.post(`http://localhost:5000/api/categories/${selectedCategory._id}/subcategories`, 
        { name: newSubcategory },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setShowSubModal(false);
      setNewSubcategory('');
      setSelectedCategory(null);
      loadCategories();
    } catch (err) {
      alert('Failed to add subcategory');
    }
  };

  // Edit subcategory
  const handleEditSubcategory = async (categoryId, oldName, newName) => {
    if (!newName.trim()) return;
    
    try {
      const token = localStorage.getItem('token');
      // Delete old
      await axios.delete(
        `http://localhost:5000/api/categories/${categoryId}/subcategories/${encodeURIComponent(oldName)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      // Add new
      await axios.post(`http://localhost:5000/api/categories/${categoryId}/subcategories`,
        { name: newName },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setEditingSub({ categoryId: null, oldName: '', newName: '' });
      loadCategories();
    } catch (err) {
      alert('Failed to edit subcategory');
    }
  };

  // Delete subcategory
  const handleDeleteSubcategory = async (categoryId, subcategory) => {
    if (!window.confirm(`Delete subcategory "${subcategory}"?`)) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(
        `http://localhost:5000/api/categories/${categoryId}/subcategories/${encodeURIComponent(subcategory)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      loadCategories();
    } catch (err) {
      alert('Failed to delete subcategory');
    }
  };

  if (loading) {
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
          <FaSpinner className="spinner" style={{ fontSize: '2rem', color: '#007bff' }} />
          <p>Loading categories...</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '2rem'
      }}>
        <h1 style={{ color: '#333', margin: 0 }}>Category Management</h1>
        <button
          onClick={() => setShowAddModal(true)}
          style={{
            background: '#007bff',
            color: 'white',
            border: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '4px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '5px'
          }}
        >
          <FaPlus /> Add Category
        </button>
      </div>

      {categories.length === 0 ? (
        <div style={{ 
          textAlign: 'center', 
          padding: '3rem', 
          background: 'white', 
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <p style={{ marginBottom: '1rem' }}>No categories found</p>
          <button
            onClick={() => setShowAddModal(true)}
            style={{
              background: '#007bff',
              color: 'white',
              border: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '4px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px'
            }}
          >
            <FaPlus /> Add Your First Category
          </button>
        </div>
      ) : (
        <div style={{ background: 'white', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          {categories.map(category => (
            <div key={category._id} style={{ borderBottom: '1px solid #eee' }}>
              {/* Category Header */}
              <div style={{
                padding: '1rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: '#f8f9fa'
              }}>
                <div 
                  style={{ display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer' }}
                  onClick={() => toggleCategory(category._id)}
                >
                  <span>
                    {expandedCategories.includes(category._id) ? <FaChevronDown /> : <FaChevronRight />}
                  </span>
                  <span style={{ fontWeight: 'bold' }}>{category.name}</span>
                  <span style={{
                    background: '#007bff',
                    color: 'white',
                    padding: '0.2rem 0.5rem',
                    borderRadius: '4px',
                    fontSize: '0.8rem'
                  }}>
                    {category.productCount || 0} products
                  </span>
                  <span style={{
                    background: '#28a745',
                    color: 'white',
                    padding: '0.2rem 0.5rem',
                    borderRadius: '4px',
                    fontSize: '0.8rem'
                  }}>
                    {category.subcategories?.length || 0} subs
                  </span>
                </div>
                
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {/* Add Subcategory Button */}
                  <button
                    onClick={() => {
                      setSelectedCategory(category);
                      setShowSubModal(true);
                    }}
                    style={{
                      background: '#28a745',
                      color: 'white',
                      border: 'none',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px'
                    }}
                  >
                    <FaPlus size={12} /> Add Sub
                  </button>
                  
                  {/* Delete Category Button */}
                  <button
                    onClick={() => handleDeleteClick(category)}
                    style={{
                      background: '#dc3545',
                      color: 'white',
                      border: 'none',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px'
                    }}
                  >
                    <FaTrash size={12} /> Delete
                  </button>
                </div>
              </div>
              
              {/* Subcategories */}
              {expandedCategories.includes(category._id) && (
                <div style={{ padding: '1rem 1rem 1rem 3rem', background: 'white' }}>
                  {category.subcategories?.length > 0 ? (
                    category.subcategories.map(sub => (
                      <div key={sub} style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.5rem',
                        background: '#f8f9fa',
                        marginBottom: '0.25rem',
                        borderRadius: '4px'
                      }}>
                        {editingSub.categoryId === category._id && editingSub.oldName === sub ? (
                          // Edit mode
                          <div style={{ display: 'flex', gap: '0.5rem', width: '100%' }}>
                            <input
                              type="text"
                              value={editingSub.newName}
                              onChange={(e) => setEditingSub({ ...editingSub, newName: e.target.value })}
                              style={{
                                flex: 1,
                                padding: '0.25rem',
                                border: '1px solid #007bff',
                                borderRadius: '4px'
                              }}
                              autoFocus
                            />
                            <button
                              onClick={() => handleEditSubcategory(category._id, sub, editingSub.newName)}
                              style={{ background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', padding: '0.25rem 0.5rem', cursor: 'pointer' }}
                            >
                              <FaSave />
                            </button>
                            <button
                              onClick={() => setEditingSub({ categoryId: null, oldName: '', newName: '' })}
                              style={{ background: '#6c757d', color: 'white', border: 'none', borderRadius: '4px', padding: '0.25rem 0.5rem', cursor: 'pointer' }}
                            >
                              <FaTimes />
                            </button>
                          </div>
                        ) : (
                          // View mode
                          <>
                            <span>{sub}</span>
                            <div>
                              <button
                                onClick={() => setEditingSub({ categoryId: category._id, oldName: sub, newName: sub })}
                                style={{ background: 'none', border: 'none', color: '#007bff', cursor: 'pointer', marginRight: '0.5rem' }}
                              >
                                <FaEdit />
                              </button>
                              <button
                                onClick={() => handleDeleteSubcategory(category._id, sub)}
                                style={{ background: 'none', border: 'none', color: '#dc3545', cursor: 'pointer' }}
                              >
                                <FaTrash />
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    ))
                  ) : (
                    <p style={{ color: '#999', fontStyle: 'italic', padding: '0.5rem' }}>
                      No subcategories yet. Click "Add Sub" to add one.
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add Category Modal */}
      {showAddModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            padding: '2rem',
            borderRadius: '8px',
            maxWidth: '400px',
            width: '90%',
            position: 'relative'
          }}>
            <button
              onClick={() => {
                setShowAddModal(false);
                setNewCategory({ name: '', subcategories: [] });
              }}
              style={{
                position: 'absolute',
                top: '10px',
                right: '10px',
                background: 'none',
                border: 'none',
                fontSize: '1.2rem',
                cursor: 'pointer'
              }}
            >
              <FaTimes />
            </button>
            
            <h3 style={{ marginBottom: '1.5rem' }}>Add New Category</h3>
            
            <input
              type="text"
              placeholder="Category name"
              value={newCategory.name}
              onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
                marginBottom: '1.5rem',
                fontSize: '1rem'
              }}
              autoFocus
            />
            
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setNewCategory({ name: '', subcategories: [] });
                }}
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
                onClick={handleAddCategory}
                style={{
                  padding: '0.5rem 1rem',
                  background: '#007bff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Subcategory Modal */}
      {showSubModal && selectedCategory && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            padding: '2rem',
            borderRadius: '8px',
            maxWidth: '400px',
            width: '90%',
            position: 'relative'
          }}>
            <button
              onClick={() => {
                setShowSubModal(false);
                setSelectedCategory(null);
                setNewSubcategory('');
              }}
              style={{
                position: 'absolute',
                top: '10px',
                right: '10px',
                background: 'none',
                border: 'none',
                fontSize: '1.2rem',
                cursor: 'pointer'
              }}
            >
              <FaTimes />
            </button>
            
            <h3 style={{ marginBottom: '1rem' }}>Add Subcategory to "{selectedCategory.name}"</h3>
            
            <input
              type="text"
              placeholder="Subcategory name"
              value={newSubcategory}
              onChange={(e) => setNewSubcategory(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
                marginBottom: '1.5rem',
                fontSize: '1rem'
              }}
              autoFocus
            />
            
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button
                onClick={() => {
                  setShowSubModal(false);
                  setSelectedCategory(null);
                  setNewSubcategory('');
                }}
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
                onClick={handleAddSubcategory}
                disabled={!newSubcategory.trim()}
                style={{
                  padding: '0.5rem 1rem',
                  background: newSubcategory.trim() ? '#28a745' : '#ccc',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: newSubcategory.trim() ? 'pointer' : 'not-allowed'
                }}
              >
                Add Subcategory
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Category Modal */}
      {showDeleteModal && categoryToDelete && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            padding: '2rem',
            borderRadius: '8px',
            maxWidth: '500px',
            width: '90%',
            position: 'relative'
          }}>
            <button
              onClick={() => {
                setShowDeleteModal(false);
                setCategoryToDelete(null);
                setMoveToCategory('');
              }}
              style={{
                position: 'absolute',
                top: '10px',
                right: '10px',
                background: 'none',
                border: 'none',
                fontSize: '1.2rem',
                cursor: 'pointer'
              }}
            >
              <FaTimes />
            </button>
            
            <h3 style={{ marginBottom: '1rem', color: '#dc3545' }}>Delete Category</h3>
            
            <p>Are you sure you want to delete <strong>"{categoryToDelete.name}"</strong>?</p>
            
            {categoryToDelete.productCount > 0 && (
              <div style={{
                background: '#fff3cd',
                border: '1px solid #ffeeba',
                color: '#856404',
                padding: '1rem',
                borderRadius: '4px',
                margin: '1rem 0'
              }}>
                <p style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>
                  ⚠️ This category has {categoryToDelete.productCount} products
                </p>
                <label style={{ display: 'block', marginBottom: '0.5rem' }}>
                  Move products to another category:
                </label>
                <select
                  value={moveToCategory}
                  onChange={(e) => setMoveToCategory(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.5rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    marginBottom: '0.5rem'
                  }}
                >
                  <option value="">Select category...</option>
                  {categories
                    .filter(c => c._id !== categoryToDelete._id)
                    .map(c => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))
                  }
                </select>
                <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
                  Products will be moved to the selected category
                </p>
              </div>
            )}

            {categoryToDelete.productCount === 0 && (
              <p style={{ color: '#dc3545', margin: '1rem 0' }}>
                This category has no products. It will be deleted permanently.
              </p>
            )}

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setCategoryToDelete(null);
                  setMoveToCategory('');
                }}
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
                onClick={handleDeleteCategory}
                disabled={categoryToDelete.productCount > 0 && !moveToCategory}
                style={{
                  padding: '0.5rem 1rem',
                  background: '#dc3545',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: (categoryToDelete.productCount > 0 && !moveToCategory) ? 'not-allowed' : 'pointer',
                  opacity: (categoryToDelete.productCount > 0 && !moveToCategory) ? 0.5 : 1
                }}
              >
                Delete Category
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminCategories;