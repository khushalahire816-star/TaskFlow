import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AuthInitializingScreen } from './ProtectedRoute';

export default function PublicRoute({ children }) {
  const { isAuthenticated, isInitializing } = useAuth();

  if (isInitializing) {
    return <AuthInitializingScreen />;
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return children;
}
