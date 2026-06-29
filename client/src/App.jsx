import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import Layout from './components/Layout';
import AdminRoute from './components/AdminRoute';
import HomePage from './pages/HomePage';
import SystemsPage from './pages/SystemsPage';
import DatacenterPage from './pages/DatacenterPage';
import NotificationsPage from './pages/NotificationsPage';
import ApprovalsPage from './pages/ApprovalsPage';
import AdminControlPage from './pages/AdminControlPage';
import OperationsPage from './pages/OperationsPage';
import EngineerRoute from './components/EngineerRoute';
import KnowledgeBankPage from './pages/KnowledgeBankPage';
import ProfilePage from './pages/ProfilePage';
import HardwarePage from './pages/HardwarePage';
import SoftwarePage from './pages/SoftwarePage';
import ServiceCallPage from './pages/ServiceCallPage';
import FeedbackPage from './pages/FeedbackPage';
import SettingsPage from './pages/SettingsPage';
import HelpPage from './pages/HelpPage';
import EngineerAmcPage from './pages/EngineerAmcPage';
import EngineerWarrantiesPage from './pages/EngineerWarrantiesPage';
import AdminWorkstationsPage from './pages/admin/AdminWorkstationsPage';
import AdminServersPage from './pages/admin/AdminServersPage';
import AdminReportsPage from './pages/admin/AdminReportsPage';
import AdminAmcWarrantyPage from './pages/admin/AdminAmcWarrantyPage';
import AssetRepositoryPage from './pages/admin/AssetRepositoryPage';
import ChatBot from './components/ChatBot';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  const { user, loading } = useAuth();

  return (
    <>
    <Routes>
      <Route
        path="/login"
        element={
          loading ? (
            <div className="loading">Loading...</div>
          ) : user ? (
            <Navigate to="/" replace />
          ) : (
            <LoginPage />
          )
        }
      />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<HomePage />} />
        <Route
          path="operations"
          element={
            <EngineerRoute>
              <OperationsPage />
            </EngineerRoute>
          }
        />
        <Route path="systems" element={<SystemsPage />} />
        <Route path="datacenter" element={<DatacenterPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="knowledge" element={<KnowledgeBankPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="hardware" element={<HardwarePage />} />
        <Route path="software" element={<SoftwarePage />} />
        <Route path="service-call" element={<ServiceCallPage />} />
        <Route path="feedback" element={<FeedbackPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="help" element={<HelpPage />} />
        <Route path="approvals" element={<ApprovalsPage />} />
        <Route
          path="engineer/amcs"
          element={
            <EngineerRoute>
              <EngineerAmcPage />
            </EngineerRoute>
          }
        />
        <Route
          path="engineer/warranties"
          element={
            <EngineerRoute>
              <EngineerWarrantiesPage />
            </EngineerRoute>
          }
        />
        <Route
          path="admin"
          element={
            <AdminRoute>
              <AdminControlPage />
            </AdminRoute>
          }
        />
        <Route
          path="admin/workstations"
          element={
            <AdminRoute>
              <AdminWorkstationsPage />
            </AdminRoute>
          }
        />
        <Route
          path="admin/servers"
          element={
            <AdminRoute>
              <AdminServersPage />
            </AdminRoute>
          }
        />
        <Route
          path="admin/reports"
          element={
            <AdminRoute>
              <AdminReportsPage />
            </AdminRoute>
          }
        />
        <Route
          path="admin/amc-warranty"
          element={
            <AdminRoute>
              <AdminAmcWarrantyPage />
            </AdminRoute>
          }
        />
        <Route
          path="admin/assets"
          element={
            <AdminRoute>
              <AssetRepositoryPage />
            </AdminRoute>
          }
        />
        <Route
          path="assets"
          element={
            <EngineerRoute>
              <AssetRepositoryPage />
            </EngineerRoute>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    {user && <ChatBot />}
    </>
  );
}
