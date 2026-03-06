import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FaSpinner, FaEnvelope, FaLock } from 'react-icons/fa';

const AdminLogin = () => {
  const navigate = useNavigate();
  const { login } = useAuth(); // Use AuthContext instead of direct API call
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Use the login function from AuthContext
    const result = await login(formData.email, formData.password);
    
    if (result.success) {
      // No need to manually set localStorage - AuthContext does it
      // No need to reload - AuthContext updates state immediately
      navigate('/admin');
    } else {
      setError(result.error);
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-container" style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: '100vh',
      backgroundColor: '#f0f8ff'
    }}>
      <div className="login-card" style={{
        background: 'white',
        padding: '2.5rem',
        borderRadius: '12px',
        boxShadow: '0 8px 20px rgba(0,0,0,0.1)',
        textAlign: 'center',
        maxWidth: '400px',
        width: '90%'
      }}>
        <h1 style={{ 
          color: '#007bff', 
          marginBottom: '1rem',
          fontSize: '2rem'
        }}>
          Admin Login
        </h1>
        
        <p style={{ 
          marginBottom: '2rem', 
          color: '#666',
          fontSize: '0.95rem'
        }}>
          Sign in with your admin credentials
        </p>

        {error && (
          <div style={{
            background: '#f8d7da',
            border: '1px solid #f5c6cb',
            color: '#721c24',
            padding: '1rem',
            borderRadius: '8px',
            marginBottom: '1.5rem',
            fontSize: '0.9rem'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1rem', textAlign: 'left' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: '#555' }}>
              Email
            </label>
            <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #ddd', borderRadius: '4px' }}>
              <FaEnvelope style={{ margin: '0 0.5rem', color: '#999' }} />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: 'none',
                  outline: 'none'
                }}
                placeholder="admin@hogtie.com"
              />
            </div>
          </div>

          <div style={{ marginBottom: '1.5rem', textAlign: 'left' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: '#555' }}>
              Password
            </label>
            <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #ddd', borderRadius: '4px' }}>
              <FaLock style={{ margin: '0 0.5rem', color: '#999' }} />
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: 'none',
                  outline: 'none'
                }}
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '0.85rem',
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: '1rem',
              fontWeight: '500',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? <FaSpinner className="spinner" /> : 'Sign In'}
          </button>
        </form>

        <p style={{ 
          marginTop: '1.5rem', 
          fontSize: '0.9rem'
        }}>
          <a href="/forgot-password" style={{ color: '#007bff', textDecoration: 'none' }}>
            Forgot Password?
          </a>
        </p>
      </div>
    </div>
  );
};

export default AdminLogin;