import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Eye,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Server,
  HardDrive,
  Package,
  AlertTriangle,
} from 'lucide-react';
import { api } from '../../api/client';
import AssetFormModal from '../../components/AssetFormModal';
import DetailModal from '../../components/DetailModal';
import {
  buildUnifiedAssets,
  computeMetrics,
  filterAssets,
  getDetailForRow,
  getFormFields,
  rowToFormInitial,
  statusClass,
} from '../../utils/assetRepository';
import '../../styles/asset-repository.css';

const TYPE_FILTERS = ['All', 'System', 'Hardware', 'Software'];

function TypeBadge({ type }) {
  const cls = type === 'System' ? 'system' : type === 'Hardware' ? 'hardware' : 'software';
  return <span className={`asset-type-badge ${cls}`}>{type}</span>;
}

function MetricCard({ label, value, icon: Icon }) {
  return (
    <div className="asset-repo-metric">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div className="asset-repo-metric-value">{value}</div>
          <div className="asset-repo-metric-label">{label}</div>
        </div>
        {Icon && <Icon size={28} className="asset-repo-metric-icon" aria-hidden />}
      </div>
    </div>
  );
}

export default function AssetRepositoryPage() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('System');
  const [search, setSearch] = useState('');
  const [profile, setProfile] = useState(null);
  const [detailModal, setDetailModal] = useState(null);
  const [modal, setModal] = useState({ open: false, type: 'System', row: null });

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([api.getSystems(), api.getDatacenter(), api.getSoftwareInventory()])
      .then(([sys, dc, sw]) => {
        const unified = buildUnifiedAssets(sys.data || [], dc.data || [], sw.data || []);
        setAssets(unified);
      })
      .catch((e) => {
        console.error(e);
        alert(e.message || 'Failed to load assets');
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => load(), [load]);

  const metrics = useMemo(() => computeMetrics(assets), [assets]);
  const filtered = useMemo(
    () => filterAssets(assets, { typeFilter, search }),
    [assets, typeFilter, search]
  );

  const openAdd = (type) => setModal({ open: true, type, row: null });
  const openEdit = (row, e) => {
    e?.stopPropagation();
    setModal({ open: true, type: row.type, row });
  };

  const handleDelete = async (row, e) => {
    e?.stopPropagation();
    if (!confirm(`Delete this ${row.type.toLowerCase()}?`)) return;
    try {
      if (row.type === 'System') await api.deleteSystem(row.backendId);
      else if (row.type === 'Hardware') await api.deleteDatacenter(row.backendId);
      else await api.deleteSoftware(row.backendId);
      if (profile?.backendId === row.backendId) setProfile(null);
      load();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSave = async (payload) => {
    const { type, row } = modal;
    try {
      if (type === 'System') {
        if (row) await api.updateSystem(row.backendId, payload);
        else await api.createSystem(payload);
      } else if (type === 'Hardware') {
        if (row) await api.updateDatacenter(row.backendId, payload);
        else await api.createDatacenter(payload);
      } else if (row) {
        await api.updateSoftware(row.backendId, payload);
      } else {
        await api.createSoftware(payload);
      }
      setModal({ open: false, type: 'System', row: null });
      load();
    } catch (err) {
      alert(err.message);
    }
  };

  const openProfile = (row) => setProfile(row);
  const openDetailModal = (row, e) => {
    e?.stopPropagation();
    const { title, sections } = getDetailForRow(row);
    setDetailModal({ title, sections });
  };

  if (profile) {
    const { title, sections } = getDetailForRow(profile);
    const badgeCls =
      statusClass(profile.status) === 'status-live'
        ? 'live'
        : statusClass(profile.status) === 'status-warn'
          ? 'warn'
          : 'offline';
    return (
      <div className="asset-repo asset-repo-detail">
        <div className="asset-repo-panel">
          <div className="asset-repo-detail-header">
            <div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ marginBottom: 12 }}
                onClick={() => setProfile(null)}
              >
                <ArrowLeft size={16} /> Back to repository
              </button>
              <TypeBadge type={profile.type} />
              <h2 style={{ margin: '0.5rem 0 0', fontSize: '1.5rem' }}>{title}</h2>
              <p className="asset-repo-id">ID: {profile.displayId}</p>
            </div>
            <span className={`asset-repo-detail-badge ${badgeCls}`}>{profile.status}</span>
          </div>
          <div className="asset-repo-detail-body">
            <div className="asset-repo-detail-grid">
              <div className="asset-repo-detail-field">
                <label>Network / vendor</label>
                <div>
                  {profile.ip ? (
                    <span className="asset-repo-ip">{profile.ip}</span>
                  ) : (
                    profile.col3 || '—'
                  )}
                </div>
              </div>
              <div className="asset-repo-detail-field">
                <label>Primary info</label>
                <div>{profile.col3 || '—'}</div>
              </div>
              <div className="asset-repo-detail-field">
                <label>Assignment / licenses</label>
                <div>{profile.col4}</div>
              </div>
            </div>
            {sections.map((section) => (
              <div key={section.title} className="asset-repo-detail-section">
                <h4>{section.title}</h4>
                <div className="asset-repo-detail-grid">
                  {section.items.map((item, i) => (
                    <div key={`${item.label}-${i}`} className="asset-repo-detail-field">
                      <label>{item.label}</label>
                      <div>{item.value ?? '—'}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <div style={{ marginTop: 24, display: 'flex', gap: 8 }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={(e) => openEdit(profile, e)}>
                <Pencil size={14} /> Edit
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ color: '#dc2626' }}
                onClick={(e) => handleDelete(profile, e)}
              >
                <Trash2 size={14} /> Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="asset-repo">
      <div className="asset-repo-hero">
        <h2>EDS Data Centre Asset Management</h2>
        <p>Unified control panel for compute systems, data center hardware, and software lifecycle.</p>
        <div className="asset-repo-actions">
          <button type="button" className="btn btn-primary btn-sm" onClick={() => openAdd('System')}>
            <Plus size={14} /> Add System
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => openAdd('Hardware')}>
            <Plus size={14} /> Add Hardware
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => openAdd('Software')}>
            <Plus size={14} /> Add Software
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={load}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      <div className="asset-repo-metrics">
        <MetricCard label="Systems" value={metrics.counts.System} icon={Server} />
        <MetricCard label="Hardware" value={metrics.counts.Hardware} icon={HardDrive} />
        <MetricCard label="Software" value={metrics.counts.Software} icon={Package} />
        <MetricCard label="AMC expiring (30d)" value={metrics.expiringAmc} icon={AlertTriangle} />
      </div>

      <div className="asset-repo-panel">
        <div className="asset-repo-toolbar">
          <div className="asset-repo-filters">
            {TYPE_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                className={typeFilter === f ? 'active' : ''}
                onClick={() => setTypeFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
          <input
            type="search"
            className="asset-repo-search"
            placeholder="Search repository..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search assets"
          />
        </div>

        {loading ? (
          <div className="asset-repo-empty">Loading infrastructure repository...</div>
        ) : filtered.length === 0 ? (
          <div className="asset-repo-empty">No assets match your filters.</div>
        ) : (
          <div className="asset-repo-table-wrap">
            <table className="asset-repo-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Asset</th>
                  <th>IP / Vendor</th>
                  <th>Details</th>
                  <th>Assignment</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => (
                  <tr key={`${row.type}-${row.backendId}`} onClick={() => openProfile(row)}>
                    <td>
                      <TypeBadge type={row.type} />
                    </td>
                    <td>
                      <div className="asset-repo-name">{row.name}</div>
                      <div className="asset-repo-id">ID: {row.displayId}</div>
                    </td>
                    <td>
                      {row.ip ? (
                        <span className="asset-repo-ip">{row.ip}</span>
                      ) : (
                        <span className="asset-repo-vendor">{row.col3}</span>
                      )}
                    </td>
                    <td>
                      <div>{row.col3}</div>
                      {row.col3Sub && <div className="asset-repo-sub">{row.col3Sub}</div>}
                    </td>
                    <td>
                      <div>{row.col4}</div>
                      {row.col4Sub && <div className="asset-repo-sub">{row.col4Sub}</div>}
                    </td>
                    <td>
                      <span className={`asset-status-dot ${statusClass(row.status)}`} />
                      {row.status}
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <div className="asset-repo-row-actions">
                        <button type="button" title="Quick view" onClick={(e) => openDetailModal(row, e)}>
                          <Eye size={14} />
                        </button>
                        <button type="button" title="Edit" onClick={(e) => openEdit(row, e)}>
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          className="danger"
                          title="Delete"
                          onClick={(e) => handleDelete(row, e)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AssetFormModal
        open={modal.open}
        title={modal.row ? `Edit ${modal.type}` : `Add ${modal.type}`}
        fields={getFormFields(modal.type)}
        initial={rowToFormInitial(modal.row)}
        wide
        onClose={() => setModal({ open: false, type: 'System', row: null })}
        onSave={handleSave}
      />

      <DetailModal
        open={!!detailModal}
        title={detailModal?.title}
        sections={detailModal?.sections || []}
        onClose={() => setDetailModal(null)}
      />
    </div>
  );
}
