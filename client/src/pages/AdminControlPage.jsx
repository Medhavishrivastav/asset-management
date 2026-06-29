import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  Edit3,
  CheckSquare,
  Users,
  Server,
  HardDrive,
  Bell,
} from 'lucide-react';
import { api } from '../api/client';
import PageHeader from '../components/PageHeader';

export default function AdminControlPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.getAdminControl().then(setData).catch(console.error);
  }, []);

  const permissions = data?.permissions || [];

  return (
    <>
      <PageHeader title="Admin Controller">
        <span className="admin-badge">
          <Shield size={14} style={{ marginRight: 6, verticalAlign: 'middle' }} />
          Full controller access
        </span>
      </PageHeader>

      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-value">{data?.pendingApprovals ?? '—'}</div>
            <div className="stat-label">Pending approvals</div>
          </div>
          <div className="stat-icon orange">
            <CheckSquare size={22} />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-value">{data?.totalAssets ?? '—'}</div>
            <div className="stat-label">Total assets</div>
          </div>
          <div className="stat-icon blue">
            <Server size={22} />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-value">{data?.systemsLive ?? '—'}</div>
            <div className="stat-label">Systems live</div>
          </div>
          <div className="stat-icon green">
            <Edit3 size={22} />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-value">{data?.unreadNotifications ?? '—'}</div>
            <div className="stat-label">Unread alerts</div>
          </div>
          <div className="stat-icon red">
            <Bell size={22} />
          </div>
        </div>
      </div>

      <div className="charts-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="panel-card">
          <h3>Controller permissions</h3>
          <ul className="perm-list">
            {permissions.map((p) => (
              <li key={p}>
                <CheckSquare size={16} className="perm-icon" />
                {p.replace(/_/g, ' ')}
              </li>
            ))}
          </ul>
        </div>
        <div className="panel-card">
          <h3>Quick actions</h3>
          <div className="quick-actions">
            <Link to="/approvals" className="quick-action-btn">
              <CheckSquare size={20} /> Review approvals
            </Link>
            <Link to="/systems" className="quick-action-btn">
              <Server size={20} /> Edit systems
            </Link>
            <Link to="/datacenter" className="quick-action-btn">
              <HardDrive size={20} /> Edit data center
            </Link>
            <Link to="/notifications" className="quick-action-btn">
              <Bell size={20} /> Notifications
            </Link>
          </div>
        </div>
      </div>

      <div className="panel-card" style={{ marginTop: 20 }}>
        <h3>Network health</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Status: <strong>{data?.networkHealth || '—'}</strong> · Avg CPU {data?.avgCpuUsage ?? 0}% ·
          Avg temp {data?.avgTemperature ?? 0}°C
        </p>
      </div>
    </>
  );
}
