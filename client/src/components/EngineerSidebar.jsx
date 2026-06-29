import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  Network,
  Server,
  Bell,
  BarChart2,
  Wrench,
  ShieldCheck,
  Settings,
  LogOut,
  HardDrive,
  Package,
  User,
  PlusSquare,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../hooks/useNotifications';

const links = [
  { to: '/', icon: LayoutDashboard, label: 'Overview', end: true },
  { to: '/approvals', icon: ClipboardList, label: 'Service Calls' },
  { to: '/operations', icon: Network, label: 'Network' },
  { to: '/assets', icon: Server, label: 'Asset Repository' },
  { to: '/systems', icon: Server, label: 'Systems' },
  { to: '/hardware', icon: HardDrive, label: 'Hardware' },
  { to: '/software', icon: Package, label: 'Software' },
  { to: '/notifications', icon: Bell, label: 'Alerts', badge: true },
  { to: '/datacenter', icon: BarChart2, label: 'Reports' },
  { to: '/engineer/amcs', icon: Wrench, label: 'AMCs' },
  { to: '/engineer/warranties', icon: ShieldCheck, label: 'Warranties' },
  { to: '/service-call', icon: PlusSquare, label: 'Create call' },
  { to: '/profile', icon: User, label: 'Profile' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function EngineerSidebar({ onLogout }) {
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
        <span className="sidebar-user-label">{user?.label}: {user?.loginId}</span>
        <span className="sidebar-user-signed">{user?.signedInAs}</span>
      </div>
      <div className="sidebar-footer">
        <button type="button" className="nav-item sidebar-logout" onClick={onLogout}>
          <LogOut className="nav-icon" size={20} />
          <span className="nav-label">Log Out</span>
        </button>
      </div>
    </>
  );
}
