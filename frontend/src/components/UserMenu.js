import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaShoppingBag, FaCog, FaSignOutAlt, FaChevronDown } from 'react-icons/fa'; // Removed FaUser

const UserMenu = () => {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="user-menu" style={{ display: 'flex', gap: '0.5rem' }}>
        <Link to="/login" className="nav-link" style={{ color: '#007bff' }}>Login</Link>
        <Link to="/signup" className="nav-link" style={{ 
          background: '#007bff', 
          color: 'white', 
          padding: '0.25rem 1rem', 
          borderRadius: '4px' 
        }}>Sign Up</Link>
      </div>
    );
  }

  return (
    <div className="user-menu" style={{ position: 'relative' }}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          padding: '8px',
          borderRadius: '4px'
        }}
      >
        {user.profilePicture ? (
          <img
            src={user.profilePicture}
            alt={user.name}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              objectFit: 'cover'
            }}
          />
        ) : (
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            background: '#007bff',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '14px',
            fontWeight: 'bold'
          }}>
            {user.name?.charAt(0).toUpperCase()}
          </div>
        )}
        <span style={{ marginRight: '4px' }}>{user.name?.split(' ')[0]}</span>
        <FaChevronDown style={{ fontSize: '12px' }} />
      </button>

      {isOpen && (
        <div style={{
          position: 'absolute',
          top: '100%',
          right: 0,
          width: '250px',
          background: 'white',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          zIndex: 1000,
          marginTop: '8px'
        }}>
          <div style={{
            padding: '16px',
            borderBottom: '1px solid #eee'
          }}>
            <div style={{ fontWeight: 'bold' }}>{user.name}</div>
            <div style={{ fontSize: '0.9rem', color: '#666' }}>{user.email}</div>
          </div>

          <div style={{ padding: '8px 0' }}>
            <MenuItem
              icon={<FaShoppingBag />}
              text="My Orders"
              onClick={() => {
                setIsOpen(false);
                navigate('/profile/orders');
              }}
            />
            <MenuItem
              icon={<FaCog />}
              text="Profile Settings"
              onClick={() => {
                setIsOpen(false);
                navigate('/profile');
              }}
            />
            <MenuItem
              icon={<FaSignOutAlt />}
              text="Logout"
              onClick={() => {
                setIsOpen(false);
                logout();
              }}
              style={{ color: '#dc3545' }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

const MenuItem = ({ icon, text, onClick, style }) => (
  <button
    onClick={onClick}
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      width: '100%',
      padding: '10px 16px',
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      textAlign: 'left',
      fontSize: '0.95rem',
      transition: 'background 0.2s',
      ...style
    }}
    onMouseOver={(e) => e.currentTarget.style.background = '#f8f9fa'}
    onMouseOut={(e) => e.currentTarget.style.background = 'none'}
  >
    <span style={{ fontSize: '1.1rem' }}>{icon}</span>
    {text}
  </button>
);

export default UserMenu;