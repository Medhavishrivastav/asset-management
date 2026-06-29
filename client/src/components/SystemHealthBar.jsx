import { useId, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Cell,
} from 'recharts';
import { AlertTriangle, Activity, CheckCircle2, XCircle, Clock } from 'lucide-react';
import '../styles/health-bar.css';

const METRICS = [
  { key: 'critical', label: 'Critical', short: 'Crit', color: '#ef4444', path: '/notifications', Icon: AlertTriangle },
  { key: 'warning', label: 'Warnings', short: 'Warn', color: '#fb923c', path: '/notifications', Icon: Activity },
  { key: 'live', label: 'Live', short: 'Live', color: '#34d399', path: '/systems', Icon: CheckCircle2 },
  { key: 'dead', label: 'Dead', short: 'Dead', color: '#94a3b8', path: '/systems', Icon: XCircle },
  { key: 'sla', label: 'SLA', short: 'SLA', color: '#60a5fa', path: '/approvals', Icon: Clock },
];

const CHART_H = 34;

function buildSparkline(healthy) {
  const base = healthy ? 88 : 52;
  return Array.from({ length: 10 }, (_, i) => ({
    i,
    health: Math.round(base + Math.sin(i * 0.7) * (healthy ? 5 : 14)),
  }));
}

/** Compact health strip: mini boxes + table + system health graph */
export default function SystemHealthBar({ healthBar = {}, variant = 'fixed' }) {
  const navigate = useNavigate();
  const sparkId = useId().replace(/:/g, '');
  const hb = healthBar;

  const live = Number(hb.live) || 0;
  const dead = Number(hb.dead) || 0;
  const healthy = Boolean(hb.healthy);
  const maxCount = Math.max(...METRICS.map((m) => Number(hb[m.key]) || 0), 1);
  const totalDevices = live + dead || 1;
  const healthScore = Math.round(
    Math.max(0, Math.min(100, 100 - (Number(hb.critical) || 0) * 12 - (Number(hb.warning) || 0) * 5 - dead * 8 - (Number(hb.sla) || 0) * 6))
  );

  const sparkData = useMemo(() => buildSparkline(healthy), [healthy]);

  const barChartData = METRICS.map((m) => ({
    name: m.short,
    value: Number(hb[m.key]) || 0,
    fill: m.color,
    key: m.key,
  }));

  const className = `ops-health-bar health-bar-visual ${
    variant === 'inline' ? 'health-bar-inline' : variant === 'embedded' ? 'health-bar-embedded' : ''
  }`;
  const strokeColor = healthy ? '#34d399' : '#fb923c';
  const Tag = variant === 'embedded' ? 'div' : 'footer';

  return (
    <Tag className={className} role={variant === 'embedded' ? 'group' : undefined}>
      <div className="health-bar-metrics">
        {METRICS.map(({ key, label, color, path, Icon }) => {
          const value = Number(hb[key]) || 0;
          const pct = Math.round((value / maxCount) * 100);
          return (
            <button
              key={key}
              type="button"
              className={`health-mini-box health-mini-${key}`}
              onClick={() => navigate(path)}
              title={`${value} ${label}`}
            >
              <Icon size={11} className="health-mini-icon" />
              <span className="health-mini-value">{value}</span>
              <span className="health-mini-label">{label}</span>
              <div className="health-mini-bar-track">
                <div className="health-mini-bar-fill" style={{ width: `${pct}%`, background: color }} />
              </div>
            </button>
          );
        })}
      </div>

      <div className="health-bar-table-wrap">
        <table className="health-bar-table">
          <thead>
            <tr>
              <th>Metric</th>
              <th>#</th>
              <th>Level</th>
            </tr>
          </thead>
          <tbody>
            {METRICS.map((m) => {
              const value = Number(hb[m.key]) || 0;
              return (
                <tr
                  key={m.key}
                  onClick={() => navigate(m.path)}
                  onKeyDown={(e) => e.key === 'Enter' && navigate(m.path)}
                  role="button"
                  tabIndex={0}
                >
                  <td>{m.label}</td>
                  <td className="health-bar-table-num">{value}</td>
                  <td>
                    <div className="health-bar-table-bar">
                      <div
                        className="health-bar-table-fill"
                        style={{
                          width: `${Math.round((value / maxCount) * 100)}%`,
                          background: m.color,
                        }}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="health-bar-chart-box">
        <div className="health-bar-chart-head">
          <span>System health</span>
          <strong className={healthy ? 'health-status-ok' : 'health-status-warn'}>
            {healthy ? 'Healthy' : 'Warning'} · {healthScore}%
          </strong>
        </div>
        <div className="health-bar-charts-row">
          <div className="health-spark-wrap">
            <ResponsiveContainer width="100%" height={CHART_H}>
              <AreaChart data={sparkData} margin={{ top: 2, right: 2, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id={sparkId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={strokeColor} stopOpacity={0.45} />
                    <stop offset="100%" stopColor={strokeColor} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="health"
                  stroke={strokeColor}
                  fill={`url(#${sparkId})`}
                  strokeWidth={1.5}
                  dot={false}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="health-mini-bar-chart">
            <ResponsiveContainer width="100%" height={CHART_H}>
              <BarChart data={barChartData} margin={{ top: 0, right: 0, left: -22, bottom: -4 }}>
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 7 }} interval={0} axisLine={false} tickLine={false} />
                <YAxis hide domain={[0, maxCount]} />
                <Bar dataKey="value" radius={[2, 2, 0, 0]} maxBarSize={10}>
                  {barChartData.map((entry) => (
                    <Cell key={entry.key} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="health-score-row">
          <div className="health-score-track">
            <div
              className="health-score-fill"
              style={{
                width: `${healthScore}%`,
                background: healthy
                  ? 'linear-gradient(90deg, #34d399, #22d3ee)'
                  : 'linear-gradient(90deg, #fb923c, #ef4444)',
              }}
            />
          </div>
          <span className="health-score-caption">
            Live {live}/{totalDevices}
          </span>
        </div>
      </div>
    </Tag>
  );
}
