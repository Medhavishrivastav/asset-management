import OperationsDashboard from './AdminOperationsDashboard';
import RoleSessionBanner from '../components/RoleSessionBanner';

export default function ServiceEngineerDashboard() {
  return (
    <>
      <RoleSessionBanner />
      <OperationsDashboard
        title="Service Engineer Dashboard"
        subtitle="Real-time view of service operations and infrastructure health"
      />
    </>
  );
}
