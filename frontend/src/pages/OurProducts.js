import React, { useState, useEffect, useCallback } from 'react';
import ProductCard from '../components/ProductCard';
import FilterSidebar from '../components/FilterSidebar';
import { useProducts } from '../context/ProductContext';
import { FaFilter } from 'react-icons/fa';

const OurProducts = () => {
  const { products, loading } = useProducts();
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState({});
  const [sortBy, setSortBy] = useState('popularity');

  // Memoize filterAndSortProducts to prevent unnecessary re-renders
  const filterAndSortProducts = useCallback(() => {
    let filtered = [...products];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply all selected filters
    Object.keys(selectedFilters).forEach(filterType => {
      const filterValue = selectedFilters[filterType];
      
      if (!filterValue) return;

      if (filterType === 'price') {
        // Handle price range
        if (filterValue.min !== undefined) {
          filtered = filtered.filter(product => {
            if (filterValue.max) {
              return product.price >= filterValue.min && product.price <= filterValue.max;
            } else {
              return product.price >= filterValue.min;
            }
          });
        }
      } else {
        // Handle other filters
        filtered = filtered.filter(product => {
          // Get the actual value to compare
          const compareValue = filterValue.value !== undefined ? filterValue.value : filterValue;
          
          // Check direct product fields
          if (product[filterType]) {
            if (product[filterType].toLowerCase() === compareValue.toLowerCase()) {
              return true;
            }
          }
          
          // Check filterValues map
          if (product.filterValues && product.filterValues[filterType]) {
            const productFilterValue = product.filterValues[filterType];
            if (productFilterValue.toLowerCase() === compareValue.toLowerCase()) {
              return true;
            }
          }
          
          return false;
        });
      }
    });

    // Sorting
    switch(sortBy) {
      case 'price-low':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'newest':
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      default: // popularity
        filtered.sort((a, b) => (b.reviews || 0) - (a.reviews || 0));
    }

    setFilteredProducts(filtered);
  }, [products, searchTerm, selectedFilters, sortBy]);

  useEffect(() => {
    filterAndSortProducts();
  }, [filterAndSortProducts]);

  const handleFilterChange = (filter) => {
    if (filter.type === 'clear') {
      setSelectedFilters({});
      return;
    }

    setSelectedFilters(prev => {
      const currentValue = prev[filter.type];
      
      // If it's the same value being toggled off
      if (currentValue && currentValue.value === filter.value.value) {
        const { [filter.type]: _, ...rest } = prev;
        return rest;
      }
      
      // Set new value
      return { ...prev, [filter.type]: filter.value };
    });
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="container text-center py-5">
          <div className="spinner"></div>
          <p>Loading products...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="container">
        {/* Header with Search and Sort */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 className="text-center mb-4">Our Products</h1>
          
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Search Bar */}
            <div style={{ flex: 1, minWidth: '250px' }}>
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #ddd',
                  borderRadius: '4px'
                }}
              />
            </div>

            {/* Filter Toggle Button (Mobile) */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              style={{
                padding: '0.75rem 1rem',
                background: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              <FaFilter /> Filters
            </button>

            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{
                padding: '0.75rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
                minWidth: '200px'
              }}
            >
              <option value="popularity">Sort by: Popularity</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="newest">Newest First</option>
            </select>
          </div>

          {/* Active Filters Display */}
          {Object.keys(selectedFilters).length > 0 && (
            <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {Object.entries(selectedFilters).map(([type, value]) => (
                <span
                  key={type}
                  style={{
                    background: '#e9ecef',
                    padding: '0.25rem 0.75rem',
                    borderRadius: '20px',
                    fontSize: '0.9rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                >
                  {type}: {value.name || value.label}
                  <button
                    onClick={() => handleFilterChange({ type, value })}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }}
                  >
                    ×
                  </button>
                </span>
              ))}
              <button
                onClick={() => setSelectedFilters({})}
                style={{
                  background: '#dc3545',
                  color: 'white',
                  border: 'none',
                  padding: '0.25rem 0.75rem',
                  borderRadius: '20px',
                  fontSize: '0.9rem',
                  cursor: 'pointer'
                }}
              >
                Clear All
              </button>
            </div>
          )}
        </div>

        {/* Main Content with Filters */}
        <div style={{ display: 'flex', gap: '2rem', position: 'relative' }}>
          {/* Filter Sidebar */}
          <div className={showFilters ? 'filter-sidebar open' : ''}>
            <FilterSidebar
              onFilterChange={handleFilterChange}
              selectedFilters={selectedFilters}
              onClose={() => setShowFilters(false)}
              isOpen={showFilters}
            />
          </div>

          {/* Products Grid */}
          <div style={{ flex: 1 }}>
            <div style={{ marginBottom: '1rem' }}>
              <p>{filteredProducts.length} products found</p>
            </div>

            {filteredProducts.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem' }}>
                <h3>No products found</h3>
                <p>Try adjusting your filters or search term</p>
                <button
                  onClick={() => {
                    setSelectedFilters({});
                    setSearchTerm('');
                  }}
                  style={{
                    padding: '0.5rem 1rem',
                    background: '#007bff',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    marginTop: '1rem'
                  }}
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="products-grid">
                {filteredProducts.map(product => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Overlay */}
      {showFilters && (
        <div
          onClick={() => setShowFilters(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 1000,
            display: window.innerWidth <= 768 ? 'block' : 'none'
          }}
        />
      )}
    </div>
  );
};

export default OurProducts;