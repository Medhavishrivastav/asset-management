import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Shield,
  Activity,
  CheckSquare,
  Server,
  HardDrive,
  Bell,
  Settings,
  Thermometer,
  Droplets,
  Network,
  ClipboardList,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import LiveDateTime from '../components/LiveDateTime';

const quickLinks = [
  { to: '/operations', icon: Network, label: 'Network ops', desc: 'Live topology, bandwidth & SLA' },
  { to: '/admin/workstations', icon: Server, label: 'Workstations', desc: 'End-user devices' },
  { to: '/admin/servers', icon: Server, label: 'Servers', desc: 'Server room assets' },
  { to: '/approvals', icon: ClipboardList, label: 'Service desk', desc: 'Tickets & approvals' },
  { to: '/admin/reports', icon: Activity, label: 'Reports', desc: 'Charts & analytics' },
  { to: '/admin/amc-warranty', icon: CheckSquare, label: 'AMC & warranty', desc: 'Contract lifecycle' },
  { to: '/datacenter', icon: HardDrive, label: 'Data center', desc: 'Switches, UPS, storage' },
  { to: '/notifications', icon: Bell, label: 'Alerts', desc: 'Critical & warning events' },
  { to: '/admin', icon: Shield, label: 'Controller', desc: 'Permissions & users' },
];

function severityBadge(sev) {
  const s = (sev || '').toLowerCase();
  if (s === 'critical') return 'critical';
  if (s === 'warning') return 'warning';
  return 'info';
}

export default function AdminPanelPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [control, setControl] = useState(null);
  const [ops, setOps] = useState(null);

  useEffect(() => {
    Promise.all([api.getAdminControl(), api.getOperationsDashboard()])
      .then(([c, o]) => {
        setControl(c);
        setOps(o);
      })
      .catch(console.error);
  }, []);

  const hb = ops?.healthBar || {};
  const s = ops?.summary || {};

  return (
    <div className="admin-panel-page">
      <div className="admin-panel-hero">
        <div>
          <h2>Admin overview</h2>
          <p>
            {user?.signedInAs} · ID <strong>{user?.loginId}</strong> — network & asset control center
          </p>
        </div>
        <LiveDateTime variant="compact" />
      </div>

      <div className="stats-grid">
        <div className="stat-card stat-card-click" role="button" tabIndex={0} onClick={() => navigate('/approvals')}>
          <div>
            <div className="stat-value">{control?.pendingApprovals ?? s.pendingCalls ?? '—'}</div>
            <div className="stat-label">Pending service desk</div>
            <p className="stat-brief">Tickets waiting for admin review or approval</p>
          </div>
          <div className="stat-icon orange">
            <CheckSquare size={22} />
          </div>
        </div>
        <div className="stat-card stat-card-click" role="button" tabIndex={0} onClick={() => navigate('/systems')}>
          <div>
            <div className="stat-value">{control?.totalAssets ?? '—'}</div>
            <div className="stat-label">Total assets</div>
            <p className="stat-brief">Hardware registered across workstations and servers</p>
          </div>
          <div className="stat-icon blue">
            <Server size={22} />
          </div>
        </div>
        <div className="stat-card stat-card-click" role="button" tabIndex={0} onClick={() => navigate('/admin/servers')}>
          <div>
            <div className="stat-value">{hb.live ?? control?.systemsLive ?? '—'}</div>
            <div className="stat-label">Live devices</div>
            <p className="stat-brief">Systems online and reporting health right now</p>
          </div>
          <div className="stat-icon green">
            <Activity size={22} />
          </div>
        </div>
        <div className="stat-card stat-card-click" role="button" tabIndex={0} onClick={() => navigate('/notifications')}>
          <div>
            <div className="stat-value">{control?.unreadNotifications ?? hb.critical ?? '—'}</div>
            <div className="stat-label">Unread / critical</div>
            <p className="stat-brief">Alerts that need immediate administrator attention</p>
          </div>
          <div className="stat-icon red">
            <Bell size={22} />
          </div>
        </div>
      </div>

      <div className="admin-overview-grid">
        <div className="panel-card admin-overview-panel admin-overview-scroll-panel">
          <div className="admin-panel-head-row">
            <h3>Network events (recent)</h3>
            <Link to="/operations" className="btn btn-ghost btn-sm ops-panel-action-btn">
              Full dashboard
            </Link>
          </div>
          <p className="panel-brief">Latest connectivity changes, device alerts, and network activity.</p>
          <div className="admin-overview-scroll-body">
            {(ops?.networkEvents || []).length === 0 ? (
              <p className="panel-empty-hint">No recent events yet. Activity will appear here as devices report in.</p>
            ) : (
            <table className="data-table ops-compact ops-table-fixed ops-table-events">
              <thead>
                <tr>
                  <th className="ops-col-time">Time</th>
                  <th className="ops-col-event">Event</th>
                  <th className="ops-col-type">Type</th>
                  <th className="ops-col-device">Device</th>
                  <th className="ops-col-sev">Severity</th>
                </tr>
              </thead>
              <tbody>
                {(ops?.networkEvents || []).map((e, i) => (
                  <tr key={i}>
                    <td>{e.time}</td>
                    <td className="ops-cell-event" title={e.event}>
                      {e.event}
                    </td>
                    <td>{e.type}</td>
                    <td className="ops-cell-clip">{e.device}</td>
                    <td>
                      <span className={`badge badge-${severityBadge(e.severity)}`}>{e.severity}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            )}
          </div>
        </div>

        <div className="panel-card admin-overview-panel admin-critical-events-card admin-overview-scroll-panel">
          <h3 className="admin-critical-events-title">Critical events</h3>
          <p className="panel-brief">High-severity issues that may impact users or infrastructure.</p>
          <div className="admin-critical-events-scroll">
            {(ops?.criticalEvents || []).length === 0 ? (
              <p className="panel-empty-hint">No critical events. All monitored systems are stable.</p>
            ) : (
            <ul className="ops-events">
              {(ops?.criticalEvents || []).map((e, i) => (
                <li key={i}>
                  <span className="ops-event-time">{e.time}</span>
                  <div>
                    <strong>{e.message}</strong>
                    <span className="ops-event-meta">
                      {e.device} ·{' '}
                      <span className={`badge badge-${severityBadge(e.severity)}`}>{e.severity}</span>
                    </span>
                  </div>
                </li>
              ))}
            </ul>
            )}
          </div>
          <div className="admin-critical-events-footer">
            <Link to="/notifications" className="btn btn-ghost btn-sm" style={{ width: 'auto' }}>
              All alerts
            </Link>
          </div>
        </div>

        <div className="panel-card admin-overview-panel admin-env-row">
          <div className="admin-env-card">
            <Thermometer size={22} className="admin-env-icon" />
            <strong>{Number(s.serverRoomTemp || 24.7).toFixed(1)} °C</strong>
            <span>Server room temp</span>
            <span className="card-brief">Ideal range 18–27 °C for equipment safety</span>
            <span className="badge badge-live">Normal</span>
          </div>
          <div className="admin-env-card">
            <Droplets size={22} className="admin-env-icon" />
            <strong>{s.serverRoomHumidity ?? 45}%</strong>
            <span>Humidity</span>
            <span className="card-brief">Keep between 40–60% to prevent condensation</span>
            <span className="badge badge-live">Normal</span>
          </div>
          <div className="admin-env-card">
            <Network size={22} className="admin-env-icon" />
            <strong>
              {s.inboundMbps ?? 0} / {s.outboundMbps ?? 0} Mbps
            </strong>
            <span>In / Out bandwidth</span>
            <span className="card-brief">Live traffic snapshot across the core network</span>
            <Link to="/operations" className="admin-env-link">
              View chart
            </Link>
          </div>
        </div>

        <div className="panel-card admin-overview-panel admin-overview-sla admin-overview-scroll-panel">
          <div className="admin-panel-head-row">
            <h3>SLA violations</h3>
            <Link to="/approvals" className="btn btn-ghost btn-sm ops-panel-action-btn">
              Service desk
            </Link>
          </div>
          <p className="panel-brief">Open service calls that have exceeded their agreed response time.</p>
          <div className="admin-overview-scroll-body">
            {(ops?.slaViolations || []).length === 0 ? (
              <p className="panel-empty-hint">No SLA breaches. All tickets are within target response times.</p>
            ) : (
            <table className="data-table ops-compact ops-table-fixed">
              <thead>
                <tr>
                  <th className="ops-col-ticket">Ticket</th>
                  <th className="ops-col-issue">Issue</th>
                  <th className="ops-col-sla">SLA due</th>
                  <th className="ops-col-pri">Priority</th>
                </tr>
              </thead>
              <tbody>
                {(ops?.slaViolations || []).map((r) => (
                  <tr key={r.ticket}>
                    <td>{r.ticket}</td>
                    <td className="ops-cell-clip" title={r.issue}>
                      {r.issue}
                    </td>
                    <td className="ops-sla-over">{r.slaDue}</td>
                    <td>
                      <span className={`badge badge-${r.priority === 'High' ? 'critical' : 'warning'}`}>
                        {r.priority}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            )}
          </div>
        </div>
      </div>

      <h3 className="admin-panel-section-title">Quick access</h3>
      <p className="panel-brief admin-section-brief">Jump to the most-used admin tools for assets, network, and service desk.</p>
      <div className="admin-panel-grid">
        {quickLinks.map(({ to, icon: Icon, label, desc }) => (
          <Link key={to} to={to} className="admin-panel-card">
            <Icon size={28} />
            <strong>{label}</strong>
            <span>{desc}</span>
          </Link>
        ))}
      </div>

      <div className="panel-card admin-session-bar admin-only-card">
        <div className="admin-session-bar-main">
          <div className="admin-session-bar-icon" aria-hidden>
            <Shield size={22} />
          </div>
          <div className="admin-session-bar-text">
            <h3>Administrator session</h3>
            <p className="role-session-line">
              <strong>Signed in as Admin</strong> · {user?.label}: <code>{user?.loginId}</code>
            </p>
            <p className="admin-session-bar-desc">
              Full controller access — assets, approvals, network operations, and alerts.
            </p>
          </div>
        </div>
        <Link to="/admin" className="btn btn-primary btn-sm admin-session-bar-action">
          <Settings size={16} /> Controller settings
        </Link>
      </div>
    </div>
  );
}
