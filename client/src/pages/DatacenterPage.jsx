import { useEffect, useState } from 'react';
import { RefreshCw, Plus, Pencil, Trash2, ChevronRight } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import AssetFormModal from '../components/AssetFormModal';
import DetailModal from '../components/DetailModal';
import ClickableTableRow from '../components/ClickableTableRow';
import PageHeader from '../components/PageHeader';
import { getDatacenterDetailSections, getDatacenterDetailTitle } from '../utils/assetDetails';

const DC_FIELDS = [
  { key: 'asset_id', label: 'Asset ID' },
  { key: 'hardware_type', label: 'Type' },
  { key: 'hardware_make', label: 'Make' },
  { key: 'hardware_model', label: 'Model' },
  { key: 'hardware_hostname', label: 'Hostname' },
  { key: 'hardware_ip', label: 'IP' },
  { key: 'hardware_serial_number', label: 'Serial' },
  { key: 'location', label: 'Location' },
  { key: 'warranty_expiry_date', label: 'Warranty Expiry' },
  { key: 'amc_expiry_date', label: 'AMC Expiry' },
  { key: 'description', label: 'Description' },
];

export default function DatacenterPage() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, row: null });
  const [detail, setDetail] = useState(null);

  const load = () => {
    setLoading(true);
    api
      .getDatacenter()
      .then((res) => setRows(res.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => load(), []);

  const handleSave = async (payload) => {
    try {
      if (modal.row) {
        await api.updateDatacenter(modal.row.hardware_id, payload);
      } else {
        await api.createDatacenter(payload);
      }
      setModal({ open: false, row: null });
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this hardware record?')) return;
    try {
      await api.deleteDatacenter(id);
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <>
      <PageHeader title="Data Center Related Hardware">
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            style={{ width: 'auto' }}
            onClick={() => setModal({ open: true, row: null })}
          >
            <Plus size={16} /> Add hardware
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={load}>
            <RefreshCw size={16} /> Refresh
          </button>
        </div>
      </PageHeader>

      <p className="admin-hint">Signed in as {user?.signedInAs} — you can add, edit, and delete data center hardware.</p>

      <div className="panel-card">
        <h3>Switches, RTL, Storage, UPS & more ({rows.length})</h3>
        <p className="table-hint">Click a row for full details. Use actions to edit or delete.</p>
        {loading ? (
          <div className="loading">Loading hardware...</div>
        ) : (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Asset ID</th>
                  <th>Type</th>
                  <th>Make / Model</th>
                  <th>Hostname</th>
                  <th>IP</th>
                  <th>Location</th>
                  <th>Actions</th>
                  <th aria-hidden />
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <ClickableTableRow key={r.hardware_id} onOpen={() => setDetail(r)}>
                    <td>{r.hardware_id}</td>
                    <td>{r.asset_id}</td>
                    <td>{r.hardware_type}</td>
                    <td>
                      {r.hardware_make} {r.hardware_model}
                    </td>
                    <td>{r.hardware_hostname}</td>
                    <td>{r.hardware_ip || '—'}</td>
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
                        onClick={() => handleDelete(r.hardware_id)}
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
            {rows.length === 0 && <div className="empty-state">No data center hardware found.</div>}
          </div>
        )}
      </div>

      <AssetFormModal
        open={modal.open}
        title={modal.row ? 'Edit hardware' : 'Add hardware'}
        fields={DC_FIELDS}
        initial={modal.row}
        onClose={() => setModal({ open: false, row: null })}
        onSave={handleSave}
      />

      <DetailModal
        open={Boolean(detail)}
        title={detail ? getDatacenterDetailTitle(detail) : ''}
        subtitle={detail?.hardware_type || 'Data center hardware'}
        sections={detail ? getDatacenterDetailSections(detail) : []}
        onClose={() => setDetail(null)}
      />
    </>
  );
}
