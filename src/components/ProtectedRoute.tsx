
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  allowedRoles = ['vendedor', 'analista', 'gerente', 'admin'] 
}) => {
  const { isAuthenticated, hasRole, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    // Redirect to login if not authenticated
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check if user has the required role
  if (!hasRole(allowedRoles)) {
    // Redirect to unauthorized page if not allowed
    return <Navigate to="/unauthorized" replace />;
  }

  // Render the children if authenticated and authorized
  return <>{children}</>;
};

export default ProtectedRoute;
