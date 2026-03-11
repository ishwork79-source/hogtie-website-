import UserMenu from './UserMenu';
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom'; // Add useLocation
import { FaShoppingCart, FaBars } from 'react-icons/fa';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext'; // 👈 ADD THIS

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { cartCount } = useCart();
  const { isAuthenticated } = useAuth(); // 👈 ADD THIS
  const location = useLocation(); // Get current route

  // Don't show navbar on admin pages
  if (location.pathname.startsWith('/admin')) {
    return null; // Return nothing for admin pages
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white">
      <div className="container">
        <Link to="/" className="navbar-brand" onClick={() => setIsOpen(false)}>
          <div className="brand-container">
            <h1 className="brand-name">Hog-Tie</h1>
            <p className="brand-subtitle">by ROTS INTEGRATED PVT. LTD.</p>
          </div>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          onClick={() => setIsOpen(!isOpen)}
        >
          <FaBars />
        </button>

        <div className={`collapse navbar-collapse ${isOpen ? 'show' : ''}`}>
          <ul className="navbar-nav mx-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <Link to="/" className="nav-link" onClick={() => setIsOpen(false)}>HOME</Link>
            </li>
            <li className="nav-item">
              <Link to="/about-us" className="nav-link" onClick={() => setIsOpen(false)}>ABOUT US</Link>
            </li>
            <li className="nav-item">
              <Link to="/our-products" className="nav-link" onClick={() => setIsOpen(false)}>OUR PRODUCTS</Link>
            </li>
            <li className="nav-item">
              <Link to="/contact-us" className="nav-link" onClick={() => setIsOpen(false)}>CONTACT US</Link>
            </li>
            {/* 👇 ADD MY ORDERS LINK HERE - ONLY SHOW WHEN LOGGED IN */}
            {isAuthenticated && (
              <li className="nav-item">
                <Link to="/my-orders" className="nav-link" onClick={() => setIsOpen(false)}>MY ORDERS</Link>
              </li>
            )}
          </ul>

          <div className="navbar-nav ml-auto" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Link to="/cart" className="nav-link cart-link" onClick={() => setIsOpen(false)}>
              <FaShoppingCart /> CART
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </Link>
            <UserMenu />
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;