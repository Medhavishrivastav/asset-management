import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';
import {
  ClipboardList,
  CheckCircle2,
  AlertTriangle,
  Thermometer,
  Droplets,
  RefreshCw,
  Activity,
} from 'lucide-react';
import { api } from '../api/client';
import OptionsButton from '../components/OptionsButton';
import LiveDateTime from '../components/LiveDateTime';
import { useChartTooltipProps } from '../hooks/useChartTooltipProps';
import { formatTimeOnly } from '../utils/dateTime';
import '../styles/admin-ops.css';

function StatusDot({ status }) {
  const c = status === 'live' ? 'live' : status === 'warning' ? 'warning' : 'dead';
  return <span className={`ops-dot ops-dot-${c}`} title={status} />;
}

function StatusPill({ status }) {
  const map = { Live: 'live', Expired: 'critical', 'Need Action': 'warning' };
  const key = map[status] || 'info';
  return <span className={`badge badge-${key}`}>{status}</span>;
}

function NetworkTopology({ topology }) {
  if (!topology) return null;
  return (
    <div className="ops-topology">
      <div className="ops-topo-row">
        <div className="ops-node ops-node-internet">INTERNET</div>
      </div>
      <div className="ops-topo-line" />
      <div className="ops-topo-row">
        <div className="ops-node ops-node-core">
          <StatusDot status="live" />
          {topology.core?.label}
        </div>
      </div>
      <div className="ops-topo-line" />
      <div className="ops-topo-row ops-topo-servers">
        {topology.servers?.map((s) => (
          <div key={s.id} className="ops-node">
            <StatusDot status={s.status} />
            <span className="ops-node-label">{s.label}</span>
            <span className="ops-node-temp">Temp: {s.temp}°C</span>
          </div>
        ))}
      </div>
      <div className="ops-topo-line" />
      <div className="ops-topo-row ops-topo-ws">
        {topology.workstations?.map((s) => (
          <div key={s.id} className="ops-node ops-node-sm">
            <StatusDot status={s.status} />
            <span className="ops-node-label">{s.label}</span>
            <span className="ops-node-temp">{s.temp}°C</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function CircularGauge({ value, unit, label, min, max, status }) {
  const pct = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
  return (
    <div className="ops-gauge">
      <div
        className="ops-gauge-ring"
        style={{
          background: `conic-gradient(var(--accent-cyan) ${pct * 3.6}deg, rgba(148,163,184,0.15) 0)`,
        }}
      >
        <div className="ops-gauge-inner">
          <span className="ops-gauge-value">
            {value}
            <small>{unit}</small>
          </span>
        </div>
      </div>
      <p className="ops-gauge-label">{label}</p>
      <span className={`badge badge-${status === 'Normal' ? 'live' : 'warning'}`}>{status}</span>
      <p className="ops-gauge-range">
        Optimal: {min}–{max}
        {unit}
      </p>
    </div>
  );
}

export default function OperationsDashboard({
  title = 'Operations Dashboard',
  subtitle = 'Real-time infrastructure monitoring',
}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [warrantyTab, setWarrantyTab] = useState('workstations');
  const [liveTick, setLiveTick] = useState(0);
  const navigate = useNavigate();
  const tooltipProps = useChartTooltipProps();

  const load = useCallback(() => {
    api
      .getOperationsDashboard()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!autoRefresh) return undefined;
    const id = setInterval(() => {
      load();
      setLiveTick((n) => n + 1);
    }, 4000);
    return () => clearInterval(id);
  }, [autoRefresh, load]);

  if (loading && !data) {
    return <div className="loading">Loading operations dashboard...</div>;
  }

  const s = data?.summary || {};
  const charts = data?.charts || {};
  const bandwidth = charts.bandwidth || [];

  const maxBw = Math.max(...(data?.topBandwidth?.map((x) => x.total) || [1]), 1);

  return (
    <div className="ops-dashboard">
      <div className="ops-page-head">
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
      </div>
      <div className="ops-toolbar">
        <div>
          <span className="ops-live-badge">
            <span className="ops-live-pulse" /> LIVE
          </span>
          <span className="ops-updated">
            Data updated {data?.updatedAt ? formatTimeOnly(data.updatedAt) : '—'}
          </span>
        </div>
        <div className="ops-toolbar-right">
          <LiveDateTime variant="compact" className="ops-clock" />
          <label className="ops-refresh-toggle">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
            />
            Auto Refresh {autoRefresh ? 'On' : 'Off'}
          </label>
          <button type="button" className="btn btn-ghost btn-sm" onClick={load}>
            <RefreshCw size={14} /> Now
          </button>
        </div>
      </div>

      <div className="ops-kpi-row">
        <button type="button" className="ops-kpi orange ops-kpi-btn" onClick={() => navigate('/approvals')}>
          <ClipboardList size={22} />
          <div>
            <strong>{s.pendingCalls ?? 12}</strong>
            <span>Pending Calls</span>
            <small className="kpi-brief">Active tickets awaiting engineer action</small>
          </div>
        </button>
        <button type="button" className="ops-kpi green ops-kpi-btn" onClick={() => navigate('/approvals')}>
          <CheckCircle2 size={22} />
          <div>
            <strong>{s.completedCalls ?? 28}</strong>
            <span>Completed</span>
            <small className="kpi-brief">Resolved calls in the current period</small>
          </div>
        </button>
        <button type="button" className="ops-kpi red ops-kpi-btn" onClick={() => navigate('/notifications')}>
          <AlertTriangle size={22} />
          <div>
            <strong>{s.escalatedCalls ?? 4}</strong>
            <span>Escalated</span>
            <small className="kpi-brief">Priority issues flagged for follow-up</small>
          </div>
        </button>
        <button type="button" className="ops-kpi cyan ops-kpi-btn" onClick={() => navigate('/datacenter')}>
          <Thermometer size={22} />
          <div>
            <strong>{Number(s.serverRoomTemp || 24.7).toFixed(1)} °C</strong>
            <span>Server Room</span>
            <small className="kpi-brief">Data center temperature within safe range</small>
          </div>
        </button>
        <button type="button" className="ops-kpi blue ops-kpi-btn" onClick={() => navigate('/datacenter')}>
          <Droplets size={22} />
          <div>
            <strong>{s.serverRoomHumidity ?? 45} %</strong>
            <span>Humidity</span>
            <small className="kpi-brief">Relative humidity in the server room</small>
          </div>
        </button>
      </div>

      <div className="ops-grid-outer">
      <div className="ops-grid">
        <div className="ops-panel ops-span-4">
          <div className="ops-panel-head-row">
            <h3>① Network Layout</h3>
            <OptionsButton
              label="Options"
              options={[
                { label: 'Open assets', onClick: () => navigate('/systems') },
                { label: 'Network view', onClick: () => navigate('/operations') },
              ]}
            />
          </div>
          <p className="panel-brief">Core-to-edge topology with live status on each node.</p>
          <NetworkTopology topology={data?.topology} />
        </div>

        <div className="ops-panel ops-span-5">
          <h3>② Bandwidth Traffic — Live</h3>
          <p className="panel-brief">Real-time inbound and outbound traffic across the network.</p>
          <div className="ops-live-stats">
            <div>
              <span className="ops-stat-label inbound">Inbound</span>
              <strong>{s.inboundMbps ?? 0} Mbps</strong>
            </div>
            <div>
              <span className="ops-stat-label outbound">Outbound</span>
              <strong>{s.outboundMbps ?? 0} Mbps</strong>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200} key={liveTick}>
            <AreaChart data={bandwidth}>
              <defs>
                <linearGradient id="opsIn" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="opsOut" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#34d399" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="#34d399" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(148,163,184,0.08)" strokeDasharray="3 3" />
              <XAxis dataKey="time" tick={{ fill: '#64748b', fontSize: 10 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} />
              <Tooltip {...tooltipProps} />
              <Area type="monotone" dataKey="inbound" stroke="#3b82f6" fill="url(#opsIn)" strokeWidth={2} dot={false} />
              <Area type="monotone" dataKey="outbound" stroke="#34d399" fill="url(#opsOut)" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="ops-panel ops-span-3">
          <h3>③ Top Bandwidth Workstations</h3>
          <p className="panel-brief">Devices using the highest combined upload and download.</p>
          <div className="ops-bw-table">
            {data?.topBandwidth?.map((row) => (
              <div key={row.name} className="ops-bw-row">
                <span className="ops-bw-rank">{row.rank}</span>
                <span className="ops-bw-name">{row.name}</span>
                <div className="ops-bw-bars">
                  <div
                    className="ops-bw-bar in"
                    style={{ width: `${(row.inbound / maxBw) * 100}%` }}
                    title={`${row.inbound} Mbps`}
                  />
                  <div
                    className="ops-bw-bar out"
                    style={{ width: `${(row.outbound / maxBw) * 100}%` }}
                    title={`${row.outbound} Mbps`}
                  />
                </div>
                <span className="ops-bw-total">{row.total}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="ops-panel ops-span-2">
          <h3>④ Server Room Temperature</h3>
          <p className="panel-brief">Monitor cooling to protect servers and storage.</p>
          <CircularGauge
            value={Number(s.serverRoomTemp || 24.7).toFixed(1)}
            unit="°C"
            label="Temperature"
            min={18}
            max={27}
            status="Normal"
          />
        </div>

        <div className="ops-panel ops-span-2">
          <h3>⑤ Server Room Humidity</h3>
          <p className="panel-brief">Track moisture levels to avoid hardware damage.</p>
          <CircularGauge
            value={s.serverRoomHumidity ?? 45}
            unit="%"
            label="Humidity"
            min={40}
            max={60}
            status="Normal"
          />
        </div>

        <div className="ops-panel ops-span-4 ops-panel-scrollable">
          <div className="ops-panel-head-row">
            <h3>⑥ Service Calls Violating SLA</h3>
            <button type="button" className="btn btn-ghost btn-sm ops-panel-action-btn" onClick={() => navigate('/approvals')}>
              View all
            </button>
          </div>
          <p className="panel-brief">Tickets past due against agreed response targets.</p>
          <div className="ops-panel-scroll-body">
            {(data?.slaViolations || []).length === 0 ? (
              <p className="panel-empty-hint">No SLA violations. All tickets are on track.</p>
            ) : (
            <table className="data-table ops-compact ops-table-fixed">
              <thead>
                <tr>
                  <th className="ops-col-ticket">Ticket</th>
                  <th className="ops-col-issue">Issue</th>
                  <th className="ops-col-sla">SLA Due</th>
                  <th className="ops-col-pri">Priority</th>
                </tr>
              </thead>
              <tbody>
                {data?.slaViolations?.map((r) => (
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

        <div className="ops-panel ops-span-2 ops-panel-scrollable">
          <div className="ops-panel-head-row">
            <h3>⑦ AMCs Status</h3>
            <button type="button" className="btn btn-ghost btn-sm ops-panel-action-btn" onClick={() => navigate('/engineer/amcs')}>
              Manage
            </button>
          </div>
          <p className="panel-brief">Annual maintenance contracts and renewal dates.</p>
          <div className="ops-panel-scroll-body">
            {(data?.amcStatus || []).length === 0 ? (
              <p className="panel-empty-hint">No AMC records loaded.</p>
            ) : (
            <table className="data-table ops-compact ops-table-fixed">
              <thead>
                <tr>
                  <th>Vendor</th>
                  <th>Type</th>
                  <th>Expiry</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data?.amcStatus?.map((r, i) => (
                  <tr key={i}>
                    <td className="ops-cell-clip">{r.vendor}</td>
                    <td>{r.type}</td>
                    <td>{r.expiry}</td>
                    <td>
                      <StatusPill status={r.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            )}
          </div>
        </div>

        <div className="ops-panel ops-span-2 ops-panel-scrollable">
          <div className="ops-panel-head-row">
            <h3>⑧ Warranty Status</h3>
            <button type="button" className="btn btn-ghost btn-sm ops-panel-action-btn" onClick={() => navigate('/engineer/warranties')}>
              Manage
            </button>
          </div>
          <div className="ops-tabs ops-tabs-fixed">
            <button
              type="button"
              className={warrantyTab === 'workstations' ? 'active' : ''}
              onClick={() => setWarrantyTab('workstations')}
            >
              Workstations ({data?.warrantyWorkstations?.length || 0})
            </button>
            <button
              type="button"
              className={warrantyTab === 'servers' ? 'active' : ''}
              onClick={() => setWarrantyTab('servers')}
            >
              Servers ({data?.warrantyServers?.length || 0})
            </button>
          </div>
          <p className="panel-brief">Hardware coverage and devices nearing expiration.</p>
          <div className="ops-panel-scroll-body">
            <table className="data-table ops-compact ops-table-fixed">
              <thead>
                <tr>
                  <th>Device</th>
                  <th>Serial</th>
                  <th>Expiry</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {(warrantyTab === 'workstations' ? data?.warrantyWorkstations : data?.warrantyServers)?.map(
                  (r, i) => (
                    <tr key={i}>
                      <td className="ops-cell-clip">{r.device}</td>
                      <td className="ops-cell-clip">{r.serial}</td>
                      <td>{r.expiry}</td>
                      <td>
                        <StatusPill status={r.status} />
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="ops-panel ops-span-4 ops-panel-scrollable">
          <div className="ops-panel-head-row">
            <h3>⑨ Network Events (Recent)</h3>
            <button type="button" className="btn btn-ghost btn-sm ops-panel-action-btn" onClick={() => navigate('/notifications')}>
              All events
            </button>
          </div>
          <div className="ops-panel-scroll-body">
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
                {data?.networkEvents?.map((e, i) => (
                  <tr key={i}>
                    <td>{e.time}</td>
                    <td className="ops-cell-event" title={e.event}>
                      {e.event}
                    </td>
                    <td>{e.type}</td>
                    <td className="ops-cell-clip">{e.device}</td>
                    <td>
                      <span
                        className={`badge badge-${e.severity === 'Critical' ? 'critical' : e.severity === 'Warning' ? 'warning' : 'info'}`}
                      >
                        {e.severity}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="ops-panel ops-span-2 ops-panel-scrollable">
          <div className="ops-panel-head-row">
            <h3>⑩ Critical Events</h3>
            <button type="button" className="btn btn-ghost btn-sm ops-panel-action-btn" onClick={() => navigate('/notifications')}>
              All alerts
            </button>
          </div>
          <div className="ops-panel-scroll-body">
            <ul className="ops-events ops-events-in-panel">
              {data?.criticalEvents?.map((e, i) => (
                <li key={i}>
                  <span className="ops-event-time">{e.time}</span>
                  <div className="ops-event-text">
                    <strong>{e.message}</strong>
                    <span className="ops-event-meta">
                      {e.device} ·{' '}
                      <span className={`badge badge-${e.severity === 'Critical' ? 'critical' : 'warning'}`}>
                        {e.severity}
                      </span>
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="ops-panel ops-span-6">
          <h3>Live CPU / RAM trend (last 24 points)</h3>
          <ResponsiveContainer width="100%" height={160} key={`cpu-${liveTick}`}>
            <LineChart data={charts.resourceUsage || []}>
              <CartesianGrid stroke="rgba(148,163,184,0.08)" />
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 9 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} />
              <Tooltip {...tooltipProps} />
              <Line type="monotone" dataKey="cpu" stroke="#3b82f6" strokeWidth={2} dot={false} name="CPU %" />
              <Line type="monotone" dataKey="ram" stroke="#a78bfa" strokeWidth={2} dot={false} name="RAM %" />
              <Line type="monotone" dataKey="disk" stroke="#fb923c" strokeWidth={2} dot={false} name="Disk %" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      </div>

    </div>
  );
}
