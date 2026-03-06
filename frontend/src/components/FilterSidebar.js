import React, { useState, useEffect } from 'react';
import { FaChevronDown, FaChevronUp, FaFilter, FaTimes } from 'react-icons/fa';
import axios from 'axios';

const FilterSidebar = ({ onFilterChange, selectedFilters, onClose, isOpen }) => {
  const [filters, setFilters] = useState([]);
  const [expandedSections, setExpandedSections] = useState({});
  const [loading, setLoading] = useState(true);
  const [productsCount, setProductsCount] = useState(0);
  const [priceRanges, setPriceRanges] = useState([]);

  useEffect(() => {
    loadFilters();
    loadProductsCount();
    calculatePriceRanges();
  }, []);

  const calculatePriceRanges = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/products');
      const products = res.data.data || [];
      
      if (products.length === 0) return;
      
      // Get all prices
      const prices = products.map(p => p.price).filter(p => !isNaN(p) && p > 0);
      
      if (prices.length === 0) return;
      
      const minPrice = Math.min(...prices);
      const maxPrice = Math.max(...prices);
      
      // Create dynamic price ranges
      const ranges = [];
      
      // Under 500
      if (minPrice < 500) {
        ranges.push({
          label: 'Under ₹500',
          min: 0,
          max: 500,
          count: prices.filter(p => p < 500).length
        });
      }
      
      // 500-1000
      if (prices.some(p => p >= 500 && p <= 1000)) {
        ranges.push({
          label: '₹500 - ₹1,000',
          min: 500,
          max: 1000,
          count: prices.filter(p => p >= 500 && p <= 1000).length
        });
      }
      
      // 1000-5000
      if (prices.some(p => p >= 1000 && p <= 5000)) {
        ranges.push({
          label: '₹1,000 - ₹5,000',
          min: 1000,
          max: 5000,
          count: prices.filter(p => p >= 1000 && p <= 5000).length
        });
      }
      
      // 5000-10000
      if (prices.some(p => p >= 5000 && p <= 10000)) {
        ranges.push({
          label: '₹5,000 - ₹10,000',
          min: 5000,
          max: 10000,
          count: prices.filter(p => p >= 5000 && p <= 10000).length
        });
      }
      
      // 10000-20000
      if (prices.some(p => p >= 10000 && p <= 20000)) {
        ranges.push({
          label: '₹10,000 - ₹20,000',
          min: 10000,
          max: 20000,
          count: prices.filter(p => p >= 10000 && p <= 20000).length
        });
      }
      
      // Above 20000
      if (maxPrice > 20000) {
        ranges.push({
          label: 'Above ₹20,000',
          min: 20000,
          max: null,
          count: prices.filter(p => p > 20000).length
        });
      }
      
      setPriceRanges(ranges);
    } catch (err) {
      console.error('Failed to calculate price ranges:', err);
    }
  };

  const loadFilters = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:5000/api/filters/active');
      const filtersData = res.data.data || [];
      
      // Get all products to calculate counts
      const productsRes = await axios.get('http://localhost:5000/api/products');
      const products = productsRes.data.data || [];
      
      // Calculate counts for each filter option
      filtersData.forEach(filter => {
        filter.options.forEach(option => {
          let count = 0;
          
          products.forEach(product => {
            // Check direct product fields
            if (product[filter.type] && 
                product[filter.type].toLowerCase() === option.value.toLowerCase()) {
              count++;
            }
            // Check filterValues map
            else if (product.filterValues && 
                     product.filterValues[filter.type] && 
                     product.filterValues[filter.type].toLowerCase() === option.value.toLowerCase()) {
              count++;
            }
          });
          
          option.count = count;
        });
      });
      
      setFilters(filtersData);
      
      // Initialize all sections as expanded
      const expanded = {};
      filtersData.forEach((_, index) => {
        expanded[index] = true;
      });
      setExpandedSections(expanded);
    } catch (err) {
      console.error('Failed to load filters:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadProductsCount = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/products');
      setProductsCount(res.data.data?.length || 0);
    } catch (err) {
      console.error('Failed to load products count:', err);
    }
  };

  const toggleSection = (index) => {
    setExpandedSections(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const handleFilterSelect = (filterType, option) => {
    onFilterChange({
      type: filterType,
      value: option
    });
  };

  const handlePriceRangeSelect = (range) => {
    onFilterChange({
      type: 'price',
      value: range
    });
  };

  const isSelected = (filterType, optionValue) => {
    const selected = selectedFilters[filterType];
    if (!selected) return false;
    
    if (filterType === 'price') {
      return selected.min === optionValue.min && selected.max === optionValue.max;
    }
    
    if (Array.isArray(selected)) {
      return selected.some(v => v.value === optionValue);
    }
    return selected.value === optionValue;
  };

  const clearFilters = () => {
    onFilterChange({ type: 'clear' });
  };

  const sidebarStyles = {
    width: '100%',
    maxWidth: '320px',
    background: 'white',
    borderRadius: '12px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
    padding: '1.25rem',
    height: 'fit-content',
    transition: 'all 0.3s ease',
    border: '1px solid #eee',
    position: 'sticky',
    top: '100px'
  };

  if (window.innerWidth <= 768) {
    sidebarStyles.position = 'fixed';
    sidebarStyles.top = 0;
    sidebarStyles.left = isOpen ? 0 : '-100%';
    sidebarStyles.height = '100vh';
    sidebarStyles.zIndex = 1000;
    sidebarStyles.borderRadius = 0;
    sidebarStyles.maxWidth = '85%';
    sidebarStyles.boxShadow = '4px 0 20px rgba(0,0,0,0.15)';
    sidebarStyles.overflowY = 'auto';
  }

  return (
    <>
      {isOpen && window.innerWidth <= 768 && (
        <div
          onClick={onClose}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 999,
            animation: 'fadeIn 0.3s ease'
          }}
        />
      )}

      <div style={sidebarStyles}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem',
          paddingBottom: '1rem',
          borderBottom: '2px solid #f0f0f0'
        }}>
          <h3 style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.75rem', 
            margin: 0,
            fontSize: '1.2rem',
            color: '#333'
          }}>
            <FaFilter style={{ color: '#007bff' }} /> Filters
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {selectedFilters && Object.keys(selectedFilters).length > 0 && (
              <button
                onClick={clearFilters}
                style={{
                  background: '#f8f9fa',
                  border: '1px solid #ddd',
                  color: '#666',
                  padding: '0.25rem 0.75rem',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '0.85rem'
                }}
              >
                Clear All
              </button>
            )}
            {window.innerWidth <= 768 && (
              <button
                onClick={onClose}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '1.2rem',
                  cursor: 'pointer',
                  color: '#666'
                }}
              >
                <FaTimes />
              </button>
            )}
          </div>
        </div>

        <div style={{
          marginBottom: '1.5rem',
          padding: '0.75rem',
          background: '#f8f9fa',
          borderRadius: '8px',
          textAlign: 'center',
          fontSize: '0.95rem',
          color: '#666'
        }}>
          <span style={{ fontWeight: 'bold', color: '#007bff' }}>{productsCount}</span> products found
        </div>

        {/* Price Range Section - Auto-detected */}
        {priceRanges.length > 0 && (
          <div style={{ marginBottom: '1.5rem' }}>
            <div
              onClick={() => toggleSection('price')}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                cursor: 'pointer',
                marginBottom: '1rem',
                paddingBottom: '0.25rem',
                borderBottom: '1px solid #eee'
              }}
            >
              <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: '600', color: '#333' }}>
                Price Range
              </h4>
              {expandedSections['price'] ? 
                <FaChevronUp style={{ color: '#999', fontSize: '0.8rem' }} /> : 
                <FaChevronDown style={{ color: '#999', fontSize: '0.8rem' }} />
              }
            </div>
            
            {expandedSections['price'] && (
              <div>
                {priceRanges.map((range, index) => (
                  <label
                    key={index}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '0.75rem',
                      cursor: 'pointer',
                      color: '#555'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <input
                        type="radio"
                        name="priceRange"
                        checked={isSelected('price', range)}
                        onChange={() => handlePriceRangeSelect(range)}
                        style={{ 
                          marginRight: '0.75rem',
                          width: '16px',
                          height: '16px',
                          cursor: 'pointer'
                        }}
                      />
                      <span style={{ fontSize: '0.95rem' }}>{range.label}</span>
                    </div>
                    <span style={{ 
                      fontSize: '0.85rem', 
                      color: '#999',
                      background: '#f5f5f5',
                      padding: '0.15rem 0.5rem',
                      borderRadius: '12px'
                    }}>
                      ({range.count})
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Dynamic Filters from Database */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <div className="spinner" style={{
              width: '30px',
              height: '30px',
              border: '3px solid #f3f3f3',
              borderTop: '3px solid #007bff',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              margin: '0 auto 1rem'
            }} />
            <p>Loading filters...</p>
          </div>
        ) : (
          filters.map((filter, index) => (
            <div key={filter._id} style={{ marginBottom: '1.5rem' }}>
              <div
                onClick={() => toggleSection(index)}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                  marginBottom: '1rem',
                  paddingBottom: '0.25rem',
                  borderBottom: '1px solid #eee'
                }}
              >
                <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: '600', color: '#333' }}>
                  {filter.name}
                </h4>
                {expandedSections[index] ? 
                  <FaChevronUp style={{ color: '#999', fontSize: '0.8rem' }} /> : 
                  <FaChevronDown style={{ color: '#999', fontSize: '0.8rem' }} />
                }
              </div>
              
              {expandedSections[index] && (
                <div>
                  {filter.options.map((option, optIndex) => (
                    <label
                      key={optIndex}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '0.75rem',
                        cursor: 'pointer',
                        color: '#555'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        <input
                          type={filter.type === 'color' ? 'radio' : 'checkbox'}
                          name={filter.type}
                          checked={isSelected(filter.type, option.value)}
                          onChange={() => handleFilterSelect(filter.type, option)}
                          style={{ 
                            marginRight: '0.75rem',
                            width: '16px',
                            height: '16px',
                            cursor: 'pointer'
                          }}
                        />
                        {filter.type === 'color' && (
                          <div style={{
                            width: '16px',
                            height: '16px',
                            borderRadius: '4px',
                            background: option.value,
                            border: '1px solid #ddd',
                            marginRight: '0.5rem'
                          }} />
                        )}
                        <span style={{ fontSize: '0.95rem' }}>{option.name}</span>
                      </div>
                      <span style={{ 
                        fontSize: '0.85rem', 
                        color: '#999',
                        background: '#f5f5f5',
                        padding: '0.15rem 0.5rem',
                        borderRadius: '12px'
                      }}>
                        ({option.count || 0})
                      </span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          ))
        )}

        {window.innerWidth <= 768 && (
          <button
            onClick={onClose}
            style={{
              width: '100%',
              padding: '0.85rem',
              background: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              marginTop: '1rem',
              fontSize: '1rem',
              fontWeight: '600'
            }}
          >
            Apply Filters
          </button>
        )}
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </>
  );
};

export default FilterSidebar;