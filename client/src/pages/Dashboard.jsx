import { useEffect, useState } from 'react';
import {
  Server,
  Monitor,
  HardDrive,
  Bell,
  Thermometer,
  Cpu,
  Activity,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { api } from '../api/client';

const PIE_COLORS = ['#34d399', '#f87171', '#fb923c', '#3b82f6', '#a78bfa'];

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [charts, setCharts] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getDashboardSummary(), api.getDashboardCharts()])
      .then(([s, c]) => {
        setSummary(s);
        setCharts(c);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading dashboard...</div>;

  const stats = [
    { label: 'Total Assets', value: summary?.totalAssets ?? 0, icon: Server, color: 'blue' },
    { label: 'Systems Live', value: summary?.systemsLive ?? 0, icon: Monitor, color: 'green' },
    { label: 'Systems Inactive', value: summary?.systemsInactive ?? 0, icon: Activity, color: 'orange' },
    { label: 'Data Center Items', value: summary?.datacenterTotal ?? 0, icon: HardDrive, color: 'purple' },
    { label: 'Avg CPU %', value: `${summary?.avgCpuUsage ?? 0}%`, icon: Cpu, color: 'cyan' },
    { label: 'Avg Temp °C', value: summary?.avgTemperature ?? 0, icon: Thermometer, color: 'red' },
    { label: 'Unread Alerts', value: summary?.unreadNotifications ?? 0, icon: Bell, color: 'orange' },
  ];

  return (
    <>
      <div className="stats-grid">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="stat-card">
            <div>
              <div className="stat-value">{value}</div>
              <div className="stat-label">{label}</div>
            </div>
            <div className={`stat-icon ${color}`}>
              <Icon size={22} />
            </div>
          </div>
        ))}
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3>Bandwidth Traffic (24h)</h3>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={charts?.bandwidth || []}>
              <defs>
                <linearGradient id="inbound" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="outbound" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#34d399" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#34d399" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
              <XAxis dataKey="time" tick={{ fill: '#64748b', fontSize: 11 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  background: '#111b2e',
                  border: '1px solid rgba(148,163,184,0.2)',
                  borderRadius: 8,
                }}
              />
              <Area type="monotone" dataKey="inbound" stroke="#3b82f6" fill="url(#inbound)" name="Inbound Mbps" />
              <Area type="monotone" dataKey="outbound" stroke="#34d399" fill="url(#outbound)" name="Outbound Mbps" />
              <Legend />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Resource Usage by Host</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={charts?.resourceUsage || []} layout="vertical" margin={{ left: 80 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
              <XAxis type="number" tick={{ fill: '#64748b', fontSize: 11 }} />
              <YAxis dataKey="name" type="category" tick={{ fill: '#94a3b8', fontSize: 11 }} width={75} />
              <Tooltip
                contentStyle={{
                  background: '#111b2e',
                  border: '1px solid rgba(148,163,184,0.2)',
                  borderRadius: 8,
                }}
              />
              <Bar dataKey="cpu" fill="#3b82f6" name="CPU %" radius={[0, 4, 4, 0]} />
              <Bar dataKey="ram" fill="#a78bfa" name="RAM %" radius={[0, 4, 4, 0]} />
              <Bar dataKey="disk" fill="#fb923c" name="Disk %" radius={[0, 4, 4, 0]} />
              <Legend />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>System Status Distribution</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={charts?.statusDistribution || []}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={4}
                label={({ name, value }) => `${name}: ${value}`}
              >
                {(charts?.statusDistribution || []).map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: '#111b2e',
                  border: '1px solid rgba(148,163,184,0.2)',
                  borderRadius: 8,
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Data Center Hardware Types</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={charts?.hardwareTypes || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} angle={-20} textAnchor="end" height={60} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  background: '#111b2e',
                  border: '1px solid rgba(148,163,184,0.2)',
                  borderRadius: 8,
                }}
              />
              <Bar dataKey="value" fill="#22d3ee" name="Count" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="panel-card">
        <h3>Network Health: {summary?.networkHealth || '—'}</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          Real-time metrics from Systems and Data Center hardware tables via PHP → Node → React.
        </p>
      </div>
    </>
  );
}
