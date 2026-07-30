import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const RoleBasedRoute = ({ allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const normalizedRole = (user.role || '').toString().toLowerCase();
  const allowed = allowedRoles.map((r) => r.toString().toLowerCase());
  if (!allowed.includes(normalizedRole)) {
    return <Navigate to={normalizedRole === 'admin' ? '/admin-dashboard' : '/farmer-dashboard'} replace />;
  }

  return <Outlet />;
};

export default RoleBasedRoute;
