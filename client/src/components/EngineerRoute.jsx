import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/** Admin or service engineer */
export default function EngineerRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (!user.isAdmin && !user.isServiceEngineer) return <Navigate to="/" replace />;
  return children;
}
