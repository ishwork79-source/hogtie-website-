import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FaSpinner, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import axios from 'axios';

const VerifyEmail = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [verifying, setVerifying] = useState(true);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    verifyEmail();
  }, []);

  const verifyEmail = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/auth/verify-email/${token}`);
      
      if (response.data.success) {
        setSuccess(true);
        setError('');
        
        // Auto redirect to login after 3 seconds
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      }
    } catch (err) {
      setSuccess(false);
      setError(err.response?.data?.error || 'Verification failed');
    } finally {
      setVerifying(false);
    }
  };

  if (verifying) {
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
          <FaSpinner className="spinner" style={{ fontSize: '3rem', color: '#007bff', marginBottom: '1rem' }} />
          <h2>Verifying your email...</h2>
          <p>Please wait while we verify your email address.</p>
        </div>
      </div>
    );
  }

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
        {success ? (
          <>
            <FaCheckCircle style={{ fontSize: '4rem', color: '#28a745', marginBottom: '1rem' }} />
            <h2 style={{ color: '#28a745', marginBottom: '1rem' }}>Email Verified!</h2>
            <p style={{ marginBottom: '1.5rem', color: '#666' }}>
              Your email has been successfully verified. You will be redirected to login page in 3 seconds.
            </p>
            <Link 
              to="/login"
              style={{
                display: 'inline-block',
                padding: '0.75rem 1.5rem',
                background: '#007bff',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '4px'
              }}
            >
              Go to Login Now
            </Link>
          </>
        ) : (
          <>
            <FaTimesCircle style={{ fontSize: '4rem', color: '#dc3545', marginBottom: '1rem' }} />
            <h2 style={{ color: '#dc3545', marginBottom: '1rem' }}>Verification Failed</h2>
            <p style={{ marginBottom: '1rem', color: '#666' }}>{error}</p>
            <p style={{ marginBottom: '2rem', color: '#666' }}>
              The verification link may be expired or invalid.
            </p>
            <Link 
              to="/signup"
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
              Sign Up Again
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
          </>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;