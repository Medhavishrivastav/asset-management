import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import { Headphones, BookOpen, Monitor, RefreshCw, Star, Cpu, HardDrive, Package, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';
import { buildUserSoftwareRows } from '../utils/userSoftwareInventory';
import AiChatbot from '../components/AiChatbot';
import OptionsButton from '../components/OptionsButton';
import LiveDateTime from '../components/LiveDateTime';
import { useChartTooltipProps } from '../hooks/useChartTooltipProps';
const PIE_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

function UsagePieTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0];
  return (
    <div className="user-chart-tooltip">
      {name} : {value}
    </div>
  );
}

const pendingCalls = [
  { id: 'INC-10245', subject: 'Unable to access shared drive', priority: 'High', status: 'Open', date: '22 May 2025' },
  { id: 'INC-10238', subject: 'Outlook not syncing', priority: 'Medium', status: 'In Progress', date: '21 May 2025' },
  { id: 'INC-10230', subject: 'New software install', priority: 'Low', status: 'Open', date: '20 May 2025' },
];

export default function UserDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [charts, setCharts] = useState(null);
  const [systems, setSystems] = useState([]);
  const [workstation, setWorkstation] = useState(null);
  const [assignedCounts, setAssignedCounts] = useState({ workstation: 0, software: 0 });
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [tick, setTick] = useState(0);

  const employeeId = user?.employeeId || user?.loginId || '';

  const load = useCallback(() => {
    Promise.all([api.getDashboardSummary(), api.getDashboardCharts(), api.getSystems()]).then(
      ([s, c, sys]) => {
        setSummary(s);
        setCharts(c);
        const list = sys.data || [];
        setSystems(list);
        setWorkstation(list[0] || null);
        setAssignedCounts({
          workstation: list.length,
          software: list.length > 0 ? list.length + 3 : 0,
        });
      }
    );
  }, []);

  useEffect(() => load(), [load]);

  useEffect(() => {
    if (!autoRefresh) return undefined;
    const id = setInterval(() => {
      load();
      setTick((n) => n + 1);
    }, 5000);
    return () => clearInterval(id);
  }, [autoRefresh, load]);

  const usageData = workstation
    ? [
        { name: 'CPU', value: Number(workstation.cpu_usage_percent) || 40 },
        { name: 'RAM', value: Number(workstation.ram_usage_percent) || 55 },
        { name: 'Disk', value: Number(workstation.disk_usage_percent) || 60 },
      ]
    : [
        { name: 'CPU', value: 35 },
        { name: 'RAM', value: 52 },
        { name: 'Disk', value: 48 },
        { name: 'Network', value: 22 },
      ];

  const softwareRows = useMemo(
    () => buildUserSoftwareRows(systems, [], true, null),
    [systems]
  );
  const tooltipProps = useChartTooltipProps();

  return (
    <div className="user-dash">
      <div className="user-dash-toolbar">
        <div>
          <h2 className="user-dash-title">Welcome, ID {employeeId} 👋</h2>
          <p className="user-dash-sub">Your personal IT dashboard · only assets assigned to you</p>
        </div>
        <div className="user-dash-toolbar-right">
          <LiveDateTime variant="compact" className="user-dash-clock" />
          <label className="user-refresh-label">
            <input type="checkbox" checked={autoRefresh} onChange={(e) => setAutoRefresh(e.target.checked)} />
            Auto refresh
          </label>
          <button type="button" className="user-btn-outline" onClick={load}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      <div className="user-dash-body">
        <div className="user-dash-main">
          <div className="user-stat-row">
            <div className="user-stat-card">
              <strong>5</strong>
              <span>Pending calls</span>
              <p className="stat-brief">Open requests waiting on IT support</p>
            </div>
            <div className="user-stat-card">
              <strong>12</strong>
              <span>Completed</span>
              <p className="stat-brief">Tickets resolved for your account</p>
            </div>
            <div className="user-stat-card">
              <strong>{summary?.totalAssets ?? 158}</strong>
              <span>Knowledge articles</span>
              <p className="stat-brief">Guides and FAQs you can search anytime</p>
            </div>
            <div className="user-stat-card">
              <strong>4.6</strong>
              <span>
                <Star size={12} fill="#f59e0b" color="#f59e0b" /> Satisfaction
              </span>
              <p className="stat-brief">Average rating from your recent feedback</p>
            </div>
          </div>

          <div className="user-assigned-row user-assigned-row--workstation">
            <button type="button" className="user-assigned-card user-assigned-card--main" onClick={() => navigate('/systems')}>
              <Monitor size={28} />
              <span className="user-assigned-name">User Workstation</span>
              <span className="user-assigned-count">
                {assignedCounts.workstation} device{assignedCounts.workstation !== 1 ? 's' : ''} · System, hardware &amp; software
              </span>
              <ChevronRight size={16} className="user-assigned-chevron" />
            </button>
            <button type="button" className="user-assigned-card user-assigned-card--section" onClick={() => navigate('/systems#system')}>
              <Cpu size={22} />
              <span className="user-assigned-name">System</span>
              <span className="user-assigned-count">OS, hostname &amp; performance</span>
            </button>
            <button type="button" className="user-assigned-card user-assigned-card--section" onClick={() => navigate('/systems#hardware')}>
              <HardDrive size={22} />
              <span className="user-assigned-name">Hardware</span>
              <span className="user-assigned-count">Devices assigned to you</span>
            </button>
            <button type="button" className="user-assigned-card user-assigned-card--section" onClick={() => navigate('/systems#software')}>
              <Package size={22} />
              <span className="user-assigned-name">Software</span>
              <span className="user-assigned-count">{assignedCounts.software} licensed items</span>
            </button>
          </div>

          <div className="user-panel user-ws-dataset user-assigned-dataset-panel">
            <h3>
              <Monitor size={18} /> Assigned user datasets
            </h3>
            <p className="panel-brief">A quick snapshot of systems, hardware, and software linked to your ID.</p>
            <div className="user-ws-dataset-grid">
              <div className="user-dataset-card">
                <h4>Assigned systems</h4>
                <p className="user-dataset-count">{systems.length} assigned workstation{systems.length !== 1 ? 's' : ''}</p>
                <p className="card-brief">PCs and laptops registered under your profile</p>
                <ul className="user-dataset-list">
                  {systems.length === 0 ? (
                    <li className="user-dataset-empty">No workstations assigned to your ID yet.</li>
                  ) : (
                    systems.slice(0, 3).map((s) => (
                      <li key={s.work_station_id}>
                        {s.hostname || s.asset_id || 'Unknown'} · {s.ip_address || 'No IP'}
                      </li>
                    ))
                  )}
                </ul>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => navigate('/systems#system')}
                >
                  View systems
                </button>
              </div>
              <div className="user-dataset-card">
                <h4>Assigned hardware</h4>
                <p className="user-dataset-count">{systems.length} device{systems.length !== 1 ? 's' : ''}</p>
                <p className="card-brief">Physical equipment on your workstation</p>
                <ul className="user-dataset-list">
                  {systems.slice(0, 3).map((s) => (
                    <li key={`hw-${s.work_station_id}`}>
                      {[s.make, s.model].filter(Boolean).join(' ') || 'Workstation'} · {s.serial_number || 'No serial'}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => navigate('/systems#hardware')}
                >
                  View hardware
                </button>
              </div>
              <div className="user-dataset-card">
                <h4>Assigned software</h4>
                <p className="user-dataset-count">{softwareRows.length} item{softwareRows.length !== 1 ? 's' : ''}</p>
                <p className="card-brief">Licensed apps installed for your use</p>
                <ul className="user-dataset-list">
                  {softwareRows.slice(0, 3).map((s) => (
                    <li key={s.id}>{s.name} · {s.version}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => navigate('/systems#software')}
                >
                  View software
                </button>
              </div>
            </div>
          </div>

          <div className="user-action-row">
            <div className="user-action-card blue">
              <Headphones size={26} />
              <h4>Service Call</h4>
              <p className="user-action-brief">Raise or track IT support requests</p>
              <OptionsButton
                label="Options"
                options={[
                  { label: 'Create new call', onClick: () => navigate('/service-call') },
                  { label: 'View my tickets', onClick: () => navigate('/approvals') },
                  { label: 'Escalate ticket', onClick: () => navigate('/service-call') },
                ]}
              />
            </div>
            <div className="user-action-card green">
              <BookOpen size={26} />
              <h4>Knowledge Bank</h4>
              <p className="user-action-brief">Browse guides before opening a ticket</p>
              <OptionsButton
                label="Options"
                options={[
                  { label: 'Search articles', onClick: () => navigate('/knowledge') },
                  { label: 'FAQs', onClick: () => navigate('/knowledge') },
                  { label: 'SOPs & guides', onClick: () => navigate('/knowledge') },
                ]}
              />
            </div>
            <div className="user-action-card purple">
              <Monitor size={26} />
              <h4>My PC</h4>
              <p className="user-action-brief">View workstation details and report issues</p>
              <OptionsButton
                label="Options"
                options={[
                  { label: 'View workstation', onClick: () => navigate('/systems') },
                  { label: 'Report an issue', onClick: () => navigate('/notifications') },
                  { label: 'Request upgrade', onClick: () => navigate('/approvals') },
                ]}
              />
            </div>
          </div>

          {workstation && (
            <div className="user-panel user-ws-panel">
              <h3>
                <Monitor size={18} /> User Workstation — ID {employeeId}
              </h3>
              <div className="user-ws-layout">
                <div
                  className="user-ws-info workstation-card-clickable"
                  role="button"
                  tabIndex={0}
                  onClick={() => navigate('/systems')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate('/systems');
                    }
                  }}
                  title="View full workstation details"
                >
                  <div><label>Hostname</label><p>{workstation.hostname}</p></div>
                  <div><label>IP</label><p>{workstation.ip_address}</p></div>
                  <div><label>OS</label><p>{workstation.os_name} {workstation.os_version}</p></div>
                  <div><label>Asset tag</label><p>{workstation.asset_id}</p></div>
                  <div><label>RAM</label><p>{workstation.ram_gb} GB</p></div>
                  <div><label>Status</label><p><span className="user-badge live">{workstation.status}</span></p></div>
                </div>
                <div className="user-ws-chart">
                  <p className="user-chart-label">Resource usage (live)</p>
                  <ResponsiveContainer width="100%" height={140} key={tick}>
                    <LineChart data={[{ t: 'CPU', v: workstation.cpu_usage_percent }, { t: 'RAM', v: workstation.ram_usage_percent }, { t: 'Disk', v: workstation.disk_usage_percent }]}>
                      <CartesianGrid stroke="#e2e8f0" />
                      <XAxis dataKey="t" tick={{ fill: '#64748b', fontSize: 11 }} />
                      <YAxis tick={{ fill: '#64748b', fontSize: 11 }} domain={[0, 100]} />
                      <Tooltip {...tooltipProps} />
                      <Line type="monotone" dataKey="v" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          <div className="user-graph-row">
            <div className="user-panel user-graph-panel">
              <h3>My network usage (live)</h3>
              <p className="panel-brief">Inbound and outbound traffic on your assigned device.</p>
              <ResponsiveContainer width="100%" height={200} key={`bw-${tick}`}>
                <AreaChart data={charts?.bandwidth || []}>
                  <defs>
                    <linearGradient id="uIn" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="uOut" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
                  <XAxis dataKey="time" tick={{ fill: '#64748b', fontSize: 10 }} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 10 }} />
                  <Tooltip {...tooltipProps} />
                  <Area type="monotone" dataKey="inbound" stroke="#3b82f6" fill="url(#uIn)" name="Inbound" />
                  <Area type="monotone" dataKey="outbound" stroke="#10b981" fill="url(#uOut)" name="Outbound" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="user-panel user-graph-panel user-donut-panel">
              <h3>Device usage split</h3>
              <p className="panel-brief">How CPU, memory, disk, and network are being used.</p>
              <div className="user-donut-wrap">
                <ResponsiveContainer width="100%" height={190}>
                  <PieChart>
                    <Pie
                      data={usageData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="46%"
                      innerRadius={46}
                      outerRadius={72}
                      paddingAngle={3}
                      stroke="transparent"
                    >
                      {(usageData || []).map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<UsagePieTooltip />} />
                    <Legend
                      verticalAlign="bottom"
                      iconType="circle"
                      formatter={(value) => <span className="user-donut-legend">{value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="user-panel">
            <div className="user-panel-head">
              <div>
                <h3>My pending service calls</h3>
                <p className="panel-brief">Track open tickets and their current status.</p>
              </div>
              <OptionsButton
                label="Ticket actions"
                options={[
                  { label: 'Create new ticket', onClick: () => navigate('/service-call') },
                  { label: 'Export list', onClick: () => navigate('/approvals') },
                  { label: 'Contact support', onClick: () => navigate('/notifications') },
                ]}
              />
            </div>
            <div className="user-table-wrap">
              <table className="user-table user-table-compact">
                <thead>
                  <tr>
                    <th>Ticket ID</th>
                    <th>Subject</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {pendingCalls.map((c) => (
                    <tr key={c.id}>
                      <td><strong>{c.id}</strong></td>
                      <td className="user-table-subject">{c.subject}</td>
                      <td>
                        <span className={`user-badge ${c.priority === 'High' ? 'high' : c.priority === 'Medium' ? 'med' : 'low'}`}>
                          {c.priority}
                        </span>
                      </td>
                      <td><span className="user-badge info">{c.status}</span></td>
                      <td className="user-table-date">{c.date}</td>
                      <td className="user-table-actions">
                        <OptionsButton
                          options={[
                            { label: 'View details', onClick: () => navigate('/approvals') },
                            { label: 'Add comment', onClick: () => navigate('/notifications') },
                            { label: 'Close ticket', onClick: () => navigate('/approvals') },
                          ]}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <aside className="user-dash-ai">
          <AiChatbot />
        </aside>
      </div>

    </div>
  );
}
