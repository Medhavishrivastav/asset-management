import { useTheme } from '../context/ThemeContext';
import ThemeToggle from '../components/ThemeToggle';
import PageHeader from '../components/PageHeader';

export default function SettingsPage() {
  const { theme } = useTheme();

  return (
    <>
      <PageHeader title="Settings" />
      <div className="panel-card">
        <h3>Appearance</h3>
        <p className="page-intro">Current theme: {theme === 'light' ? 'Day / Light mode' : 'Night / Dark mode'}</p>
        <ThemeToggle />
      </div>
      <div className="panel-card">
        <h3>Notifications</h3>
        <label className="user-refresh-label" style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <input type="checkbox" defaultChecked />
          Email me when a service call is updated
        </label>
        <label className="user-refresh-label" style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <input type="checkbox" defaultChecked />
          Show desktop alerts for new notifications
        </label>
      </div>
    </>
  );
}
