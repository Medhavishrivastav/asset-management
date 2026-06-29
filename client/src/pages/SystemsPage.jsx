import { useEffect, useState } from 'react';
import { RefreshCw, Plus, Pencil, Trash2, ChevronRight } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import AssetFormModal from '../components/AssetFormModal';
import DetailModal from '../components/DetailModal';
import ClickableTableRow from '../components/ClickableTableRow';
import PageHeader from '../components/PageHeader';
import UserWorkstationView from '../components/UserWorkstationView';
import { getSystemDetailSections, getSystemDetailTitle } from '../utils/assetDetails';

const SYSTEM_FIELDS = [
  { key: 'asset_id', label: 'Asset ID' },
  { key: 'hostname', label: 'Hostname' },
  { key: 'ip_address', label: 'IP Address' },
  { key: 'make', label: 'Make' },
  { key: 'model', label: 'Model' },
  { key: 'os_name', label: 'OS Name' },
  { key: 'os_version', label: 'OS Version' },
  { key: 'ram_gb', label: 'RAM (GB)', type: 'number' },
  { key: 'storage_gb', label: 'Storage (GB)', type: 'number' },
  { key: 'status', label: 'Status', type: 'select', options: ['live', 'inactive'] },
  { key: 'location', label: 'Location' },
  { key: 'warranty_expiry_date', label: 'Warranty Expiry' },
  { key: 'amc_expiry_date', label: 'AMC Expiry' },
];

function StatusBadge({ status }) {
  const s = (status || '').toLowerCase();
  return <span className={`badge badge-${s === 'live' ? 'live' : 'inactive'}`}>{status || '—'}</span>;
}

export default function SystemsPage() {
  const { user, isAdmin, isServiceEngineer } = useAuth();
  const isEmployeePortal = !isAdmin && !isServiceEngineer;
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, row: null });
  const [detail, setDetail] = useState(null);

  const load = () => {
    setLoading(true);
    api
      .getSystems()
      .then((res) => setRows(res.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => load(), []);

  const handleSave = async (payload) => {
    try {
      if (modal.row) {
        await api.updateSystem(modal.row.work_station_id, payload);
      } else {
        await api.createSystem(payload);
      }
      setModal({ open: false, row: null });
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this system?')) return;
    try {
      await api.deleteSystem(id);
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  if (isEmployeePortal) {
    return <UserWorkstationView />;
  }

  return (
    <>
      <PageHeader title="Hardware Assets — Systems">
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            style={{ width: 'auto' }}
            onClick={() => setModal({ open: true, row: null })}
          >
            <Plus size={16} /> Add system
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={load}>
            <RefreshCw size={16} /> Refresh
          </button>
        </div>
      </PageHeader>

      <p className="admin-hint">
        {`Signed in as ${user?.signedInAs} — you can add, edit, and delete systems.`}
      </p>

      <div className="panel-card">
        <h3>Workstations & Servers ({rows.length})</h3>
        <p className="table-hint">Click a row for full details. Use actions to edit or delete.</p>
        {loading ? (
          <div className="loading">Loading systems...</div>
        ) : (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Asset ID</th>
                  <th>Hostname</th>
                  <th>IP</th>
                  <th>Make / Model</th>
                  <th>OS</th>
                  <th>RAM</th>
                  <th>Status</th>
                  <th>Location</th>
                  <th>Actions</th>
                  <th aria-hidden />
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <ClickableTableRow key={r.work_station_id} onOpen={() => setDetail(r)}>
                    <td>{r.work_station_id}</td>
                    <td>{r.asset_id}</td>
                    <td>{r.hostname}</td>
                    <td>{r.ip_address}</td>
                    <td>
                      {r.make} {r.model}
                    </td>
                    <td>
                      {r.os_name} {r.os_version}
                    </td>
                    <td>{r.ram_gb ? `${r.ram_gb} GB` : '—'}</td>
                    <td>
                      <StatusBadge status={r.status} />
                    </td>
                    <td>{r.location}</td>
                    <td className="actions-cell" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        className="icon-btn"
                        title="Edit"
                        onClick={() => setModal({ open: true, row: r })}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn danger"
                        title="Delete"
                        onClick={() => handleDelete(r.work_station_id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                    <td className="detail-chevron-cell" aria-hidden>
                      <ChevronRight size={16} className="detail-chevron" />
                    </td>
                  </ClickableTableRow>
                ))}
              </tbody>
            </table>
            {rows.length === 0 && <div className="empty-state">No systems found.</div>}
          </div>
        )}
      </div>

      <AssetFormModal
        open={modal.open}
        title={modal.row ? 'Edit system' : 'Add system'}
        fields={SYSTEM_FIELDS}
        initial={modal.row}
        onClose={() => setModal({ open: false, row: null })}
        onSave={handleSave}
      />

      <DetailModal
        open={Boolean(detail)}
        title={detail ? getSystemDetailTitle(detail) : ''}
        subtitle="Workstation / server"
        sections={detail ? getSystemDetailSections(detail) : []}
        onClose={() => setDetail(null)}
      />
    </>
  );
}
