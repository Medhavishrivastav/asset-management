import { useAuth } from '../context/AuthContext';
import OperationsDashboard from './AdminOperationsDashboard';

export default function OperationsPage() {
  const { isAdmin } = useAuth();

  if (isAdmin) {
    return (
      <OperationsDashboard
        title="Network Operations Dashboard"
        subtitle="Live infrastructure monitoring for administrators"
      />
    );
  }

  return (
    <OperationsDashboard
      title="Service Engineer Dashboard"
      subtitle="Real-time view of service operations and infrastructure health"
    />
  );
}
