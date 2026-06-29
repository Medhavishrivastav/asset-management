import { useAuth } from '../context/AuthContext';
import AdminPanelPage from './AdminPanelPage';
import ServiceEngineerDashboard from './ServiceEngineerDashboard';
import UserDashboard from './UserDashboard';

export default function HomePage() {
  const { isAdmin, isServiceEngineer } = useAuth();

  if (isAdmin) return <AdminPanelPage />;
  if (isServiceEngineer) return <ServiceEngineerDashboard />;
  return <UserDashboard />;
}
