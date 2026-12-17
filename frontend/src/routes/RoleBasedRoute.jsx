import { Navigate, Outlet } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { ROLE_HOME_PATHS } from '../context/AuthContext';
import Loader from '../components/common/Loader';

export default function RoleBasedRoute({ allowedRoles = [] }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loader label="Checking permissions..." />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    const fallback = ROLE_HOME_PATHS[user.role] || '/';
    return <Navigate to={fallback} replace />;
  }

  return <Outlet />;
}
