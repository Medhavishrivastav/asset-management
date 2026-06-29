import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Network,
  Monitor,
  Server,
  Bell,
  ClipboardList,
  BarChart2,
  ShieldCheck,
  Settings,
  Shield,
  HardDrive,
  Database,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../hooks/useNotifications';

const links = [
  { to: '/', icon: LayoutDashboard, label: 'Overview', end: true },
  { to: '/admin/assets', icon: Database, label: 'Asset Repository' },
  { to: '/operations', icon: Network, label: 'Network' },
  { to: '/admin/workstations', icon: Monitor, label: 'Workstations' },
  { to: '/admin/servers', icon: Server, label: 'Servers' },
  { to: '/notifications', icon: Bell, label: 'Alerts', badge: true },
  { to: '/approvals', icon: ClipboardList, label: 'Service Desk' },
  { to: '/admin/reports', icon: BarChart2, label: 'Reports' },
  { to: '/admin/amc-warranty', icon: ShieldCheck, label: 'AMCs & Warranty' },
  { to: '/datacenter', icon: HardDrive, label: 'Data Center' },
  { to: '/admin', icon: Shield, label: 'Controller' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function AdminSidebar({ onLogout }) {
  const { user } = useAuth();
  const { unread } = useNotifications({ pollMs: 25000 });

  return (
    <>
      <nav className="sidebar-nav">
        {links.map(({ to, icon: Icon, label, end, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            title={label}
          >
            <Icon className="nav-icon" size={20} />
            <span className="nav-label">{label}</span>
            {badge && unread > 0 && (
              <span className="nav-badge-count">{unread > 9 ? '9+' : unread}</span>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-user-info">
        <span className="sidebar-user-label">Admin ID: {user?.loginId}</span>
        <span className="sidebar-user-signed">{user?.signedInAs}</span>
      </div>
      <div className="sidebar-footer">
        <button type="button" className="nav-item sidebar-logout" onClick={onLogout}>
          <LogOut className="nav-icon" size={20} />
          <span className="nav-label">Sign Out</span>
        </button>
      </div>
    </>
  );
}
