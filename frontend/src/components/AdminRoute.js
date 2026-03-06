import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) return <div>Loading...</div>;
  
  if (!isAuthenticated || !isAdmin) {
    return <Navigate to="/admin/login" />;
  }
  
  return children;
};

export default AdminRoute;