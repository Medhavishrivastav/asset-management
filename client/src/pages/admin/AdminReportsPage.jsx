import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { RefreshCw } from 'lucide-react';
import { api } from '../../api/client';
import PageHeader from '../../components/PageHeader';
import { useChartTooltipProps } from '../../hooks/useChartTooltipProps';
import '../../styles/admin-reports.css';
import Animated3DCharts from '../../components/Animated3DCharts';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function AdminReportsPage() {
  const [summary, setSummary] = useState(null);
  const [charts, setCharts] = useState(null);
  const [ops, setOps] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    Promise.all([api.getDashboardSummary(), api.getDashboardCharts(), api.getOperationsDashboard()])
      .then(([s, c, o]) => {
        setSummary(s);
        setCharts(c);
        setOps(o);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => load(), []);

  const tooltipProps = useChartTooltipProps();

  if (loading && !summary) {
    return <div className="loading">Loading reports...</div>;
  }

  const statusData = charts?.statusDistribution || [];
  const hwData = charts?.hardwareTypes || [];
  const hb = ops?.healthBar || {};

  return (
    <>
      <PageHeader title="Reports & analytics">
        <button type="button" className="btn btn-ghost btn-sm" onClick={load}>
          <RefreshCw size={16} /> Refresh
        </button>
      </PageHeader>

      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-value">{summary?.totalAssets ?? '—'}</div>
            <div className="stat-label">Total assets</div>
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-value">{summary?.avgCpuUsage ?? '—'}%</div>
            <div className="stat-label">Avg CPU (live)</div>
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-value">{summary?.networkHealth ?? '—'}</div>
            <div className="stat-label">Network health</div>
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-value">{hb.critical ?? 0}</div>
            <div className="stat-label">Critical issues</div>
          </div>
        </div>
      </div>

      <div className="admin-reports-grid">
        <div className="panel-card report-chart-card report-charts-appear">
          <h3>System status distribution</h3>
          {/* 3D animated charts component */}
          <Animated3DCharts statusData={statusData} hwData={hwData} charts={charts} />
        </div>
      </div>

      <div className="panel-card" style={{ marginTop: 16 }}>
        <h3>Export & drill-down</h3>
        <p className="page-intro">Open the full operations dashboard for live bandwidth, SLA, and environmental data.</p>
        <Link to="/operations" className="btn btn-primary btn-sm" style={{ width: 'auto', display: 'inline-flex' }}>
          Open network operations
        </Link>
      </div>
    </>
  );
}
