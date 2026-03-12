import { Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import axios from 'axios';

const AdminRoute = ({ children }) => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyAdmin = async () => {
      const adminToken = localStorage.getItem('adminToken');
      
      if (!adminToken) {
        setLoading(false);
        setIsAdmin(false);
        return;
      }

      try {
        // Verify token by fetching admin data
        const response = await axios.get('http://localhost:5000/api/auth/me', {
          headers: { Authorization: `Bearer ${adminToken}` }
        });
        
        // Check if user has admin role
        setIsAdmin(response.data.data?.role === 'admin');
      } catch (error) {
        console.error('Admin verification failed:', error);
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminUser');
        setIsAdmin(false);
      } finally {
        setLoading(false);
      }
    };

    verifyAdmin();
  }, []);

  if (loading) return <div>Loading...</div>;
  
  if (!isAdmin) {
    return <Navigate to="/admin/login" />;
  }
  
  return children;
};

export default AdminRoute;