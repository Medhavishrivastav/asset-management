import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusSquare,
  BookOpen,
  Monitor,
  ClipboardList,
  Bell,
  User,
  MessageSquare,
  ChevronDown,
  LogOut,
  List,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../hooks/useNotifications';

export default function UserSidebar({ onLogout }) {
  const { user } = useAuth();
  const { unread } = useNotifications({ pollMs: 25000 });
  const [serviceOpen, setServiceOpen] = useState(false);
  const loginId = user?.employeeId || user?.loginId || '';

  const mainLinks = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard', end: true },
    { to: '/service-call', icon: PlusSquare, label: 'Create Service Call' },
    { to: '/knowledge', icon: BookOpen, label: 'Knowledge Bank' },
    { to: '/systems', icon: Monitor, label: 'My Workstation' },
    { to: '/notifications', icon: Bell, label: 'Notifications', badge: unread > 0 ? String(unread > 9 ? '9+' : unread) : null },
    { to: '/profile', icon: User, label: 'Profile' },
    { to: '/feedback', icon: MessageSquare, label: 'Feedback' },
  ];

  return (
    <>
      <nav className="sidebar-nav">
        {mainLinks.map(({ to, icon: Icon, label, end, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            title={label}
          >
            <Icon className="nav-icon" size={20} />
            <span className="nav-label">{label}</span>
            {badge && <span className="nav-badge-count">{badge}</span>}
          </NavLink>
        ))}

        <div className="nav-group">
          <button
            type="button"
            className={`nav-item nav-item-toggle ${serviceOpen ? 'open' : ''}`}
            onClick={() => setServiceOpen(!serviceOpen)}
          >
            <ClipboardList className="nav-icon" size={20} />
            <span className="nav-label">Service Calls</span>
            <ChevronDown size={16} className="nav-chevron" />
          </button>
          {serviceOpen && (
            <div className="nav-sub">
              <NavLink to="/approvals" className={({ isActive }) => `nav-item nav-sub-item ${isActive ? 'active' : ''}`}>
                <List className="nav-icon" size={18} />
                <span className="nav-label">My requests</span>
              </NavLink>
              <NavLink
                to="/service-call"
                className={({ isActive }) => `nav-item nav-sub-item ${isActive ? 'active' : ''}`}
              >
                <PlusSquare className="nav-icon" size={18} />
                <span className="nav-label">Create new call</span>
              </NavLink>
            </div>
          )}
        </div>
      </nav>

      <div className="sidebar-user-info">
        <span className="sidebar-user-label">{user?.label || 'ID'}: {loginId}</span>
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
