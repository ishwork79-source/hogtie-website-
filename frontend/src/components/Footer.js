import React from 'react';

const Footer = () => {
  return (
    <footer className="footer" style={{
      background: '#333',
      color: 'white',
      padding: '3rem 0 1rem 0',
      marginTop: 'auto'
    }}>
      <div className="container">
        <div className="row">
          <div className="col-md-4 mb-4">
            <h5 style={{ color: '#007bff' }}>Hog-Tie</h5>
            <p style={{ fontSize: '0.9rem', opacity: '0.8' }}>
              "Gifting is an Art. A tradition that tells stories of relationships defined and bonds strengthened."
            </p>
          </div>
          
          <div className="col-md-4 mb-4">
            <h5 style={{ color: '#007bff' }}>Quick Links</h5>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              <li><a href="/" style={{ color: 'white', textDecoration: 'none', opacity: '0.8' }}>Home</a></li>
              <li><a href="/about-us" style={{ color: 'white', textDecoration: 'none', opacity: '0.8' }}>About Us</a></li>
              <li><a href="/our-products" style={{ color: 'white', textDecoration: 'none', opacity: '0.8' }}>Our Products</a></li>
              <li><a href="/contact-us" style={{ color: 'white', textDecoration: 'none', opacity: '0.8' }}>Contact Us</a></li>
            </ul>
          </div>
          
          <div className="col-md-4 mb-4">
            <h5 style={{ color: '#007bff' }}>Contact Info</h5>
            <p style={{ fontSize: '0.9rem', opacity: '0.8', marginBottom: '0.5rem' }}>
              📍 123 Business Avenue, Colombo, Sri Lanka
            </p>
            <p style={{ fontSize: '0.9rem', opacity: '0.8', marginBottom: '0.5rem' }}>
              📞 +94 11 234 5678
            </p>
            <p style={{ fontSize: '0.9rem', opacity: '0.8', marginBottom: '0.5rem' }}>
              ✉️ info@hog-tie.com
            </p>
          </div>
        </div>
        
        <hr style={{ borderColor: '#555', margin: '2rem 0 1rem' }} />
        
        <div className="text-center" style={{ fontSize: '0.8rem', opacity: '0.6' }}>
          <p>&copy; {new Date().getFullYear()} Hog-Tie by ROTS INTEGRATED PVT. LTD. All rights reserved.</p>
          <p>Making gifting an art since 2024</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;