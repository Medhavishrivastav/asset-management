import { useEffect, useState } from 'react';
import { RefreshCw, Server, ChevronRight } from 'lucide-react';
import { api } from '../../api/client';
import PageHeader from '../../components/PageHeader';
import DetailModal from '../../components/DetailModal';
import ClickableTableRow from '../../components/ClickableTableRow';
import { getSystemDetailSections, getSystemDetailTitle } from '../../utils/assetDetails';

function isServer(row) {
  return (row.hostname || '').toUpperCase().includes('SERVER');
}

export default function AdminServersPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);

  const load = () => {
    setLoading(true);
    api
      .getSystems()
      .then((res) => setRows((res.data || []).filter(isServer)))
      .finally(() => setLoading(false));
  };

  useEffect(() => load(), []);

  return (
    <>
      <PageHeader title="Servers">
        <button type="button" className="btn btn-ghost btn-sm" onClick={load}>
          <RefreshCw size={16} /> Refresh
        </button>
      </PageHeader>

      <p className="admin-hint">Production and application servers on the network topology.</p>

      <div className="stats-grid" style={{ marginBottom: 20 }}>
        <div className="stat-card">
          <div>
            <div className="stat-value">{rows.filter((r) => r.status === 'live').length}</div>
            <div className="stat-label">Live</div>
          </div>
          <div className="stat-icon green">
            <Server size={22} />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-value">{rows.filter((r) => r.status !== 'live').length}</div>
            <div className="stat-label">Offline / inactive</div>
          </div>
          <div className="stat-icon red">
            <Server size={22} />
          </div>
        </div>
      </div>

      <div className="panel-card">
        <h3>Servers ({rows.length})</h3>
        <p className="table-hint">Click a row for full server details.</p>
        {loading ? (
          <div className="loading">Loading...</div>
        ) : (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Hostname</th>
                  <th>OS</th>
                  <th>IP</th>
                  <th>Status</th>
                  <th>Temp °C</th>
                  <th>Disk %</th>
                  <th>Warranty</th>
                  <th aria-hidden />
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <ClickableTableRow key={r.work_station_id} onOpen={() => setDetail(r)}>
                    <td>{r.hostname}</td>
                    <td>
                      {r.os_name} {r.os_version}
                    </td>
                    <td>{r.ip_address}</td>
                    <td>
                      <span className={`badge badge-${r.status === 'live' ? 'live' : 'critical'}`}>{r.status}</span>
                    </td>
                    <td>{r.temperature ?? '—'}</td>
                    <td>{r.disk_usage_percent ?? '—'}</td>
                    <td>{r.warranty_expiry_date || '—'}</td>
                    <td className="detail-chevron-cell" aria-hidden>
                      <ChevronRight size={16} className="detail-chevron" />
                    </td>
                  </ClickableTableRow>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <DetailModal
        open={Boolean(detail)}
        title={detail ? getSystemDetailTitle(detail) : ''}
        subtitle="Server"
        sections={detail ? getSystemDetailSections(detail) : []}
        onClose={() => setDetail(null)}
      />
    </>
  );
}
