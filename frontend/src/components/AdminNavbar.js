import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaBox, FaTags, FaCog, FaSignOutAlt, FaTachometerAlt } from 'react-icons/fa';

const AdminNavbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <nav className="admin-navbar" style={{
      background: '#007bff',
      color: 'white',
      padding: '0.5rem 1rem',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    }}>
      <div className="container" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <Link to="/admin" style={{ color: 'white', textDecoration: 'none', fontSize: '1.3rem', fontWeight: 'bold' }}>
            Hog-Tie Admin
          </Link>
          
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link 
              to="/admin" 
              className={isActive('/admin')}
              style={{
                color: 'white',
                textDecoration: 'none',
                padding: '0.5rem 1rem',
                borderRadius: '4px',
                background: isActive('/admin') ? 'rgba(255,255,255,0.2)' : 'transparent',
                display: 'flex',
                alignItems: 'center',
                gap: '0.3rem'
              }}
            >
              <FaTachometerAlt /> Dashboard
            </Link>
            
            <Link 
              to="/admin/products" 
              className={isActive('/admin/products')}
              style={{
                color: 'white',
                textDecoration: 'none',
                padding: '0.5rem 1rem',
                borderRadius: '4px',
                background: isActive('/admin/products') ? 'rgba(255,255,255,0.2)' : 'transparent',
                display: 'flex',
                alignItems: 'center',
                gap: '0.3rem'
              }}
            >
              <FaBox /> Products
            </Link>
            
            <Link 
              to="/admin/categories" 
              className={isActive('/admin/categories')}
              style={{
                color: 'white',
                textDecoration: 'none',
                padding: '0.5rem 1rem',
                borderRadius: '4px',
                background: isActive('/admin/categories') ? 'rgba(255,255,255,0.2)' : 'transparent',
                display: 'flex',
                alignItems: 'center',
                gap: '0.3rem'
              }}
            >
              <FaTags /> Categories
            </Link>
            
            <Link 
              to="/admin/settings" 
              className={isActive('/admin/settings')}
              style={{
                color: 'white',
                textDecoration: 'none',
                padding: '0.5rem 1rem',
                borderRadius: '4px',
                background: isActive('/admin/settings') ? 'rgba(255,255,255,0.2)' : 'transparent',
                display: 'flex',
                alignItems: 'center',
                gap: '0.3rem'
              }}
            >
              <FaCog /> Settings
            </Link>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ fontSize: '0.9rem' }}>
            {user?.name || user?.email}
          </span>
          <button
            onClick={logout}
            style={{
              background: 'transparent',
              border: '1px solid white',
              color: 'white',
              padding: '0.25rem 0.75rem',
              borderRadius: '4px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.3rem'
            }}
          >
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default AdminNavbar; // Make sure this line is exactly here!