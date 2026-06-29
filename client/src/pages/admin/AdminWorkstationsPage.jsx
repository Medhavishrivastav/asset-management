import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, Plus, Pencil, ChevronRight } from 'lucide-react';
import { api } from '../../api/client';
import PageHeader from '../../components/PageHeader';
import DetailModal from '../../components/DetailModal';
import ClickableTableRow from '../../components/ClickableTableRow';
import { getSystemDetailSections, getSystemDetailTitle } from '../../utils/assetDetails';

function isWorkstation(row) {
  const h = (row.hostname || '').toUpperCase();
  return !h.includes('SERVER');
}

export default function AdminWorkstationsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);

  const load = () => {
    setLoading(true);
    api
      .getSystems()
      .then((res) => setRows((res.data || []).filter(isWorkstation)))
      .finally(() => setLoading(false));
  };

  useEffect(() => load(), []);

  return (
    <>
      <PageHeader title="Workstations">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Link to="/systems" className="btn btn-primary btn-sm" style={{ width: 'auto' }}>
            <Plus size={16} /> Manage all systems
          </Link>
          <button type="button" className="btn btn-ghost btn-sm" onClick={load}>
            <RefreshCw size={16} /> Refresh
          </button>
        </div>
      </PageHeader>

      <p className="admin-hint">End-user PCs and laptops — excludes server hostnames.</p>

      <div className="panel-card">
        <h3>Workstations ({rows.length})</h3>
        <p className="table-hint">Click a row for full hardware details.</p>
        {loading ? (
          <div className="loading">Loading...</div>
        ) : rows.length === 0 ? (
          <div className="empty-state">No workstations found</div>
        ) : (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Hostname</th>
                  <th>Asset ID</th>
                  <th>IP</th>
                  <th>Status</th>
                  <th>CPU %</th>
                  <th>RAM %</th>
                  <th>Temp °C</th>
                  <th>Actions</th>
                  <th aria-hidden />
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <ClickableTableRow key={r.work_station_id} onOpen={() => setDetail(r)}>
                    <td>{r.hostname}</td>
                    <td>{r.asset_id}</td>
                    <td>{r.ip_address}</td>
                    <td>
                      <span className={`badge badge-${r.status === 'live' ? 'live' : 'inactive'}`}>{r.status}</span>
                    </td>
                    <td>{r.cpu_usage_percent ?? '—'}</td>
                    <td>{r.ram_usage_percent ?? '—'}</td>
                    <td>{r.temperature ?? '—'}</td>
                    <td onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                      <Link to="/systems" className="btn btn-ghost btn-sm" style={{ width: 'auto' }}>
                        <Pencil size={14} /> Edit
                      </Link>
                    </td>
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
        subtitle="Workstation"
        sections={detail ? getSystemDetailSections(detail) : []}
        onClose={() => setDetail(null)}
      />
    </>
  );
}
