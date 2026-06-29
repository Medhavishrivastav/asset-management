import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  User,
  Monitor,
  Bell,
  ClipboardList,
  Settings,
  LogOut,
  HelpCircle,
  CheckSquare,
  Sun,
  Moon,
  Pencil,
  HardDrive,
  Package,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function UserProfileDropdown() {
  const { user, logout, isAdmin, isServiceEngineer } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const loginId = user?.loginId || '';
  const initials = loginId.slice(0, 2).toUpperCase() || 'U';

  useEffect(() => {
    const close = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    navigate('/login', { replace: true });
  };

  const go = (path) => {
    setOpen(false);
    navigate(path);
  };

  const menuItems = isAdmin
    ? [
        { icon: User, label: 'Admin panel', action: () => go('/') },
        { icon: Settings, label: 'Controller settings', action: () => go('/admin') },
        { icon: HardDrive, label: 'Operations dashboard', action: () => go('/operations') },
        { divider: true },
        { icon: LogOut, label: 'Sign out', action: handleLogout, danger: true },
      ]
    : isServiceEngineer
      ? [
          { icon: User, label: 'Engineer overview', action: () => go('/') },
          { icon: Pencil, label: 'Edit profile', action: () => go('/profile?edit=1') },
          { icon: HardDrive, label: 'Network / operations', action: () => go('/operations') },
          { icon: ClipboardList, label: 'Service calls', action: () => go('/approvals') },
          { icon: Monitor, label: 'Assets', action: () => go('/systems') },
          { icon: HardDrive, label: 'Hardware', action: () => go('/hardware') },
          { icon: Package, label: 'Software', action: () => go('/software') },
          { icon: Bell, label: 'Alerts', action: () => go('/notifications') },
          { icon: Settings, label: 'Settings', action: () => go('/settings') },
          {
            icon: theme === 'light' ? Moon : Sun,
            label: theme === 'light' ? 'Switch to Night / Dark mode' : 'Switch to Day / Light mode',
            action: () => setTheme(theme === 'light' ? 'dark' : 'light'),
          },
          { divider: true },
          { icon: LogOut, label: 'Sign out', action: handleLogout, danger: true },
        ]
      : [
        { icon: User, label: 'My profile', action: () => go('/profile') },
        { icon: Pencil, label: 'Edit your profile', action: () => go('/profile?edit=1') },
        { icon: Monitor, label: 'User Workstation', action: () => go('/systems') },
        { icon: ClipboardList, label: 'My service calls', action: () => go('/approvals') },
        { icon: Bell, label: 'Notifications', action: () => go('/notifications') },
        { icon: CheckSquare, label: 'My requests', action: () => go('/approvals') },
        { icon: HelpCircle, label: 'Help & support', action: () => go('/help') },
        { icon: Settings, label: 'Settings', action: () => go('/settings') },
        {
          icon: theme === 'light' ? Moon : Sun,
          label: theme === 'light' ? 'Switch to Night / Dark mode' : 'Switch to Day / Light mode',
          action: () => setTheme(theme === 'light' ? 'dark' : 'light'),
        },
        { divider: true },
        { icon: LogOut, label: 'Sign out', action: handleLogout, danger: true },
      ];

  return (
    <div className="profile-dropdown-wrap" ref={ref}>
      <button
        type="button"
        className="user-chip user-chip-btn"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <div className="user-avatar">{initials}</div>
        <div className="user-chip-info">
          <strong title={`${user?.label || 'User ID'}: ${loginId}`}>
            <span className="user-chip-label-full">
              {user?.label || 'User ID'}: {loginId}
            </span>
            <span className="user-chip-label-short">{loginId}</span>
          </strong>
          <small>{user?.signedInAs}</small>
        </div>
        <ChevronDown size={16} className={`chip-chevron ${open ? 'open' : ''}`} />
      </button>

      {open && (
        <div className="profile-dropdown-menu">
          <div className="profile-dropdown-head">
            <span className="profile-dropdown-id">
              {user?.label || 'User ID'} {loginId}
            </span>
            <span>{user?.displayName}</span>
            <span className="profile-signed-line">{user?.signedInAs}</span>
          </div>
          {menuItems.map((item, i) =>
            item.divider ? (
              <hr key={`d-${i}`} className="dropdown-divider" />
            ) : (
              <button
                key={item.label}
                type="button"
                className={`dropdown-item ${item.danger ? 'danger' : ''}`}
                onClick={item.action}
              >
                <item.icon size={18} />
                {item.label}
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}
