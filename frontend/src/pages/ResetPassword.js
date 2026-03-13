import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FaLock, FaSpinner, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import axios from 'axios';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [validating, setValidating] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);

  // Validate token on page load
  useEffect(() => {
    const validateToken = async () => {
      try {
        // You can add a token validation endpoint if needed
        // For now, we'll just assume it's valid and show the form
        setTokenValid(true);
      } catch (err) {
        setTokenValid(false);
        setError('Invalid or expired reset link');
      } finally {
        setValidating(false);
      }
    };

    validateToken();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await axios.post(`http://localhost:5000/api/auth/reset-password/${token}`, {
        password
      });
      
      if (response.data.success) {
        setSuccess(true);
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  if (validating) {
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
          <h2>Validating your link...</h2>
        </div>
      </div>
    );
  }

  if (!tokenValid) {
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
          <FaTimesCircle style={{ fontSize: '4rem', color: '#dc3545', marginBottom: '1rem' }} />
          <h2 style={{ color: '#dc3545', marginBottom: '1rem' }}>Invalid Link</h2>
          <p style={{ marginBottom: '2rem', color: '#666' }}>
            This password reset link is invalid or has expired.
          </p>
          <Link 
            to="/forgot-password"
            style={{
              display: 'inline-block',
              padding: '0.75rem 1.5rem',
              background: '#007bff',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '4px'
            }}
          >
            Request New Link
          </Link>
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
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <h2 style={{ textAlign: 'center', marginBottom: '2rem', color: '#333' }}>
          Reset Password
        </h2>

        {success ? (
          <div style={{ textAlign: 'center' }}>
            <FaCheckCircle style={{ fontSize: '3rem', color: '#28a745', marginBottom: '1rem' }} />
            <p style={{ color: '#28a745', marginBottom: '1rem' }}>
              Password reset successful!
            </p>
            <p style={{ marginBottom: '2rem', color: '#666' }}>
              Redirecting to login...
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {error && (
              <div style={{
                background: '#f8d7da',
                border: '1px solid #f5c6cb',
                color: '#721c24',
                padding: '0.75rem',
                borderRadius: '4px',
                marginBottom: '1rem'
              }}>
                {error}
              </div>
            )}

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: '#555' }}>
                New Password
              </label>
              <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #ddd', borderRadius: '4px' }}>
                <FaLock style={{ margin: '0 0.5rem', color: '#999' }} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: 'none',
                    outline: 'none'
                  }}
                  placeholder="Enter new password"
                  minLength="6"
                />
              </div>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: '#555' }}>
                Confirm Password
              </label>
              <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #ddd', borderRadius: '4px' }}>
                <FaLock style={{ margin: '0 0.5rem', color: '#999' }} />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: 'none',
                    outline: 'none'
                  }}
                  placeholder="Confirm new password"
                  minLength="6"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '0.85rem',
                background: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                fontSize: '1rem',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1
              }}
            >
              {loading ? <FaSpinner className="spinner" /> : 'Reset Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ResetPassword;