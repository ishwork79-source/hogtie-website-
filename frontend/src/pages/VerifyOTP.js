import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FaSpinner, FaCheckCircle } from 'react-icons/fa';
import axios from 'axios';

const VerifyOTP = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [timer, setTimer] = useState(600); // 10 minutes in seconds
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    // Get email from signup response (you can pass via state or localStorage)
    const userEmail = localStorage.getItem('pendingVerificationEmail');
    if (userEmail) {
      setEmail(userEmail);
    }
  }, []);

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer(prev => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    } else {
      setCanResend(true);
    }
  }, [timer]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleOtpChange = (index, value) => {
    if (value.length > 1) return; // Only allow single digit
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    // Handle backspace to go to previous input
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const otpString = otp.join('');
    
    if (otpString.length !== 6) {
      setError('Please enter all 6 digits');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await axios.post('http://localhost:5000/api/auth/verify-otp', {
        email,
        otp: otpString
      });

      if (response.data.success) {
        setSuccess(true);
        localStorage.removeItem('pendingVerificationEmail');
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setLoading(true);
    setError('');
    
    try {
      await axios.post('http://localhost:5000/api/auth/resend-otp', { email });
      setTimer(600);
      setCanResend(false);
      setOtp(['', '', '', '', '', '']);
      alert('New OTP sent to your email!');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div style={{ 
        maxWidth: '450px', 
        margin: '4rem auto', 
        padding: '2rem',
        background: 'white',
        borderRadius: '12px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
      }}>
        {success ? (
          <div style={{ textAlign: 'center' }}>
            <FaCheckCircle style={{ fontSize: '4rem', color: '#28a745', marginBottom: '1rem' }} />
            <h2 style={{ color: '#28a745', marginBottom: '1rem' }}>Email Verified!</h2>
            <p style={{ marginBottom: '2rem', color: '#666' }}>
              Your email has been verified. Redirecting to login...
            </p>
          </div>
        ) : (
          <>
            <h2 style={{ textAlign: 'center', marginBottom: '1rem', color: '#333' }}>
              Verify Your Email
            </h2>
            <p style={{ textAlign: 'center', marginBottom: '2rem', color: '#666' }}>
              Enter the 6-digit code sent to<br />
              <strong>{email}</strong>
            </p>

            {error && (
              <div style={{
                background: '#f8d7da',
                border: '1px solid #f5c6cb',
                color: '#721c24',
                padding: '0.75rem',
                borderRadius: '4px',
                marginBottom: '1.5rem',
                textAlign: 'center'
              }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div style={{
                display: 'flex',
                gap: '0.5rem',
                justifyContent: 'center',
                marginBottom: '1.5rem'
              }}>
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    id={`otp-${index}`}
                    type="text"
                    maxLength="1"
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    style={{
                      width: '50px',
                      height: '60px',
                      textAlign: 'center',
                      fontSize: '24px',
                      fontWeight: 'bold',
                      border: '2px solid #ddd',
                      borderRadius: '8px',
                      outline: 'none',
                      transition: 'border-color 0.2s'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#007bff'}
                    onBlur={(e) => e.target.style.borderColor = '#ddd'}
                    disabled={loading}
                  />
                ))}
              </div>

              <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                <span style={{ color: timer < 120 ? '#dc3545' : '#666' }}>
                  Code expires in: {formatTime(timer)}
                </span>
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
                  borderRadius: '6px',
                  fontSize: '1rem',
                  fontWeight: '500',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.7 : 1,
                  marginBottom: '1rem'
                }}
              >
                {loading ? <FaSpinner className="spinner" /> : 'Verify Email'}
              </button>

              {canResend ? (
                <button
                  type="button"
                  onClick={handleResendOTP}
                  disabled={loading}
                  style={{
                    width: '100%',
                    padding: '0.85rem',
                    background: 'none',
                    border: '1px solid #007bff',
                    color: '#007bff',
                    borderRadius: '6px',
                    fontSize: '1rem',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    opacity: loading ? 0.7 : 1
                  }}
                >
                  Resend OTP
                </button>
              ) : (
                <p style={{ textAlign: 'center', color: '#999', fontSize: '0.9rem' }}>
                  Didn't receive code? Wait {formatTime(timer)} to resend
                </p>
              )}
            </form>

            <p style={{ textAlign: 'center', marginTop: '2rem' }}>
              <Link to="/login" style={{ color: '#007bff', textDecoration: 'none' }}>
                Back to Login
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default VerifyOTP;