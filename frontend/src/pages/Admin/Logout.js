import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const AdminLogout = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Remove admin tokens only, leave user token untouched
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    
    // Redirect to admin login
    navigate('/admin/login');
  }, [navigate]);

  return <div>Logging out...</div>;
};

export default AdminLogout;