import { Outlet, useNavigate } from 'react-router-dom';
import { PanelLeftClose, PanelBottom } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LayoutChromeProvider, useLayoutChrome } from '../context/LayoutChromeContext';
import NotificationBell from './NotificationBell';
import UserProfileDropdown from './UserProfileDropdown';
import ThemeToggle from './ThemeToggle';
import UserSidebar from './UserSidebar';
import EngineerSidebar from './EngineerSidebar';
import AdminSidebar from './AdminSidebar';
import LiveDateTime from './LiveDateTime';
import ExpandableBottomPanel from './ExpandableBottomPanel';
import '../styles/user-dashboard-light.css';
import '../styles/user-sidebar.css';
import '../styles/layout-chrome.css';
import '../styles/header-compact.css';

function LayoutInner() {
  const { logout, isAdmin, isServiceEngineer, user } = useAuth();
  const navigate = useNavigate();
  const { sidebarCollapsed, bottomPanelExpanded, toggleSidebar, toggleBottomPanel } = useLayoutChrome();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const portalTitle = user?.portalName || 'Portal';
  const pageContentClass = isAdmin || isServiceEngineer ? 'page-content-ops' : 'page-content-user';
  const showBottomPanel = true;

  let headerTitle = 'User Dashboard';
  let headerSub = `ID ${user?.employeeId || user?.loginId} · Live graphs · AI assistant`;
  if (isAdmin) {
    headerTitle = 'Network Operations';
    headerSub = `Administrator · ${user?.loginId}`;
  } else if (isServiceEngineer) {
    headerTitle = 'Service Engineer';
    headerSub = `ID ${user?.loginId} · Operations`;
  }

  const layoutClass = [
    'app-layout',
    sidebarCollapsed ? 'sidebar-collapsed' : '',
    showBottomPanel ? 'has-bottom-panel' : '',
    showBottomPanel && bottomPanelExpanded ? 'bottom-panel-expanded' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={layoutClass}>
      <aside className="sidebar collapsible-sidebar" aria-label="Collapsible sidebar">
        <button
          type="button"
          className="sidebar-toggle"
          onClick={toggleSidebar}
          aria-expanded={!sidebarCollapsed}
          aria-label={sidebarCollapsed ? 'Expand collapsible sidebar' : 'Collapse collapsible sidebar'}
          title="Toggle collapsible sidebar"
        >
          <PanelLeftClose size={14} />
        </button>
        <div className="sidebar-brand">
          <img src="/logo.svg" alt="Logo" />
          <span className="nav-label">{portalTitle}</span>
        </div>

        {isAdmin && <AdminSidebar onLogout={handleLogout} />}
        {isServiceEngineer && !isAdmin && <EngineerSidebar onLogout={handleLogout} />}
        {!isAdmin && !isServiceEngineer && <UserSidebar onLogout={handleLogout} />}
      </aside>

      <div className="main-area">
        <header className="top-header top-header-compact">
          <div className="header-title">
            <h2>{headerTitle}</h2>
            <p>{headerSub}</p>
          </div>
          <div className="header-actions">
            <div className="header-chrome-toggles">
              <button
                type="button"
                className="chrome-toggle-btn"
                onClick={toggleSidebar}
                aria-expanded={!sidebarCollapsed}
                title="Toggle collapsible sidebar"
              >
                <PanelLeftClose size={15} aria-hidden />
              </button>
              {showBottomPanel && (
                <button
                  type="button"
                  className="chrome-toggle-btn"
                  onClick={toggleBottomPanel}
                  aria-expanded={bottomPanelExpanded}
                  title="Toggle expandable bottom panel"
                >
                  <PanelBottom size={15} aria-hidden />
                </button>
              )}
            </div>
            <div className="header-datetime-wrap">
              <LiveDateTime variant="header" showSeconds />
            </div>
            <ThemeToggle />
            <NotificationBell />
            <UserProfileDropdown />
          </div>
        </header>
        <main className={`page-content ${pageContentClass}`}>
          <Outlet />
        </main>
        {showBottomPanel && <ExpandableBottomPanel />}
      </div>
    </div>
  );
}

export default function Layout() {
  return (
    <LayoutChromeProvider>
      <LayoutInner />
    </LayoutChromeProvider>
  );
}
