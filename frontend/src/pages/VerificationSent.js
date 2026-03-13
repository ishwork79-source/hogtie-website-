import React from 'react';
import { Link } from 'react-router-dom';
import { FaEnvelope } from 'react-icons/fa';

const VerificationSent = () => {
  return (
    <div className="page-container">
      <div style={{ 
        maxWidth: '400px', 
        margin: '4rem auto', 
        padding: '2rem',
        background: 'white',
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        textAlign: 'center'
      }}>
        <FaEnvelope style={{ fontSize: '4rem', color: '#007bff', marginBottom: '1rem' }} />
        <h2 style={{ color: '#333', marginBottom: '1rem' }}>Check Your Email</h2>
        <p style={{ marginBottom: '1.5rem', color: '#666', lineHeight: '1.6' }}>
          We've sent a verification link to your email address.
          Please click the link to verify your account.
        </p>
        <p style={{ marginBottom: '2rem', color: '#999', fontSize: '0.9rem' }}>
          Didn't receive the email? Check your spam folder or
        </p>
        <Link 
          to="/resend-verification"
          style={{
            display: 'inline-block',
            padding: '0.75rem 1.5rem',
            background: '#007bff',
            color: 'white',
            textDecoration: 'none',
            borderRadius: '4px',
            marginRight: '1rem'
          }}
        >
          Resend Verification Email
        </Link>
        <Link 
          to="/login"
          style={{
            display: 'inline-block',
            padding: '0.75rem 1.5rem',
            background: '#6c757d',
            color: 'white',
            textDecoration: 'none',
            borderRadius: '4px'
          }}
        >
          Go to Login
        </Link>
      </div>
    </div>
  );
};

export default VerificationSent;