import { useEffect, useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw, Server, HardDrive, Package, PlusSquare, Eye, Pencil } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import PageHeader from './PageHeader';
import AssetFormModal from './AssetFormModal';
import DetailModal from './DetailModal';
import {
  getSystemDetailSections,
  getSystemDetailTitle,
  getSoftwareDetailSections,
  getSoftwareDetailTitle,
} from '../utils/assetDetails';
import '../styles/asset-repository.css';

function StatusBadge({ status }) {
  const s = (status || '').toLowerCase();
  return <span className={`badge badge-${s === 'live' || s === 'active' ? 'live' : 'inactive'}`}>{status || '—'}</span>;
}

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function countExpiring(rows = []) {
  const now = Date.now();
  return rows.reduce((count, row) => {
    const expiry = row.amc_expiry_date || row.warranty_expiry_date || row.expiry_date;
    if (!expiry) return count;
    const date = new Date(expiry);
    if (Number.isNaN(date.getTime())) return count;
    const delta = date.getTime() - now;
    return delta >= 0 && delta <= 30 * 24 * 60 * 60 * 1000 ? count + 1 : count;
  }, 0);
}

export default function UserWorkstationView() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const employeeId = user?.employeeId || user?.loginId || '';
  const [systems, setSystems] = useState([]);
  const [hardware, setHardware] = useState([]);
  const [software, setSoftware] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);
  const [editModal, setEditModal] = useState({ open: false, type: null, row: null });

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([api.getMyWorkstationSystems(), api.getMyWorkstationHardware(), api.getMyWorkstationSoftware()])
      .then(([sysRes, hwRes, swRes]) => {
        setSystems(sysRes.data || []);
        setHardware(hwRes.data || []);
        setSoftware(swRes.data || []);
      })
      .catch((error) => {
        console.error(error);
        alert(error.message || 'Failed to load workstation assets');
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const metrics = useMemo(
    () => ({
      systems: systems.length,
      hardware: hardware.length,
      software: software.length,
      expiring: countExpiring([...systems, ...hardware, ...software]),
    }),
    [systems, hardware, software]
  );

  const onMetricClick = (target) => {
    const el = document.getElementById(target);
    if (el && el.scrollIntoView) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      // fallback: navigate to fragment
      navigate(`#${target}`);
    }
  };

  const getEditFields = (type, row) => {
    const statusOptions = ['Live', 'Active', 'Inactive', 'Expired', 'Pending', 'Maintenance', 'Decommissioned'];
    if (type === 'hardware') {
      return [
        { key: 'asset_name', label: 'Asset Name' },
        { key: 'hardware_type', label: 'Asset Type' },
        { key: 'hardware_serial_number', label: 'Serial Number' },
        { key: 'assigned_date', label: 'Assigned Date' },
        { key: 'location', label: 'Location' },
        { key: 'status', label: 'Status', type: 'select', options: statusOptions },
        { key: 'notes', label: 'Notes', type: 'textarea', rows: 3 },
      ];
    }
    if (type === 'software') {
      return [
        { key: 'software_name', label: 'Software Name' },
        { key: 'version', label: 'Version' },
        { key: 'license_type', label: 'License Type' },
        { key: 'expiry_date', label: 'Expiry Date' },
        { key: 'category', label: 'Category' },
        { key: 'status', label: 'Status', type: 'select', options: statusOptions },
        { key: 'notes', label: 'Notes', type: 'textarea', rows: 3 },
      ];
    }
    return [
      { key: 'hostname', label: 'Host Name' },
      { key: 'asset_id', label: 'Asset ID' },
      { key: 'ip_address', label: 'IP Address' },
      { key: 'make', label: 'Make' },
      { key: 'model', label: 'Model' },
      { key: 'os_name', label: 'OS Name' },
      { key: 'os_version', label: 'OS Version' },
      { key: 'status', label: 'Status', type: 'select', options: statusOptions },
    ];
  };

  const openDetail = (row, type) => {
    if (!row) return;
    const title =
      type === 'software'
        ? getSoftwareDetailTitle(row)
        : type === 'hardware'
        ? row.asset_name || 'Hardware details'
        : getSystemDetailTitle(row);
    const sections =
      type === 'software'
        ? getSoftwareDetailSections(row)
        : getSystemDetailSections(row.raw || row);
    setDetail({ title, subtitle: `${type === 'software' ? 'Installed software' : 'Asset details'}`, sections });
  };

  const openEdit = (row, type) => {
    if (!row) return;
    setEditModal({
      open: true,
      type,
      row,
      title: type === 'software' ? 'Edit Software Assignment' : type === 'hardware' ? 'Edit Hardware Assignment' : 'Edit System Assignment',
      fields: getEditFields(type, row),
    });
  };

  const handleEditSave = async (payload) => {
    try {
      if (editModal.type === 'hardware') {
        await api.updateMyWorkstationHardware(editModal.row.hardware_id, payload);
      } else if (editModal.type === 'software') {
        await api.updateMyWorkstationSoftware(editModal.row.software_id, payload);
      } else if (editModal.type === 'system') {
        await api.updateMyWorkstationSystem(editModal.row.work_station_id, payload);
      }
      setEditModal({ open: false, type: null, row: null });
      load();
    } catch (error) {
      console.error(error);
      alert(error.message || 'Unable to save changes');
    }
  };

  return (
    <>
      <PageHeader title="My Workstation">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={load}>
            <RefreshCw size={16} /> Refresh
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate('/service-call')}>
            <PlusSquare size={16} /> Raise Service Call
          </button>
        </div>
      </PageHeader>

      <div className="asset-repo-hero">
        <h2>My Workstation</h2>
        <p>Employee ID {employeeId} — assigned systems, hardware assets, and software with quick edit access for your own items.</p>
      </div>

      <div className="asset-repo-metrics">
        <div
          className="asset-repo-metric"
          role="button"
          tabIndex={0}
          onClick={() => onMetricClick('system')}
          onKeyDown={(e) => (e.key === 'Enter' ? onMetricClick('system') : null)}
          style={{ cursor: 'pointer' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div className="asset-repo-metric-value">{metrics.systems}</div>
              <div className="asset-repo-metric-label">Total Systems Assigned</div>
            </div>
            <Server size={28} className="asset-repo-metric-icon" aria-hidden />
          </div>
        </div>
        <div
          className="asset-repo-metric"
          role="button"
          tabIndex={0}
          onClick={() => onMetricClick('hardware')}
          onKeyDown={(e) => (e.key === 'Enter' ? onMetricClick('hardware') : null)}
          style={{ cursor: 'pointer' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div className="asset-repo-metric-value">{metrics.hardware}</div>
              <div className="asset-repo-metric-label">Total Hardware Assigned</div>
            </div>
            <HardDrive size={28} className="asset-repo-metric-icon" aria-hidden />
          </div>
        </div>
        <div
          className="asset-repo-metric"
          role="button"
          tabIndex={0}
          onClick={() => onMetricClick('software')}
          onKeyDown={(e) => (e.key === 'Enter' ? onMetricClick('software') : null)}
          style={{ cursor: 'pointer' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div className="asset-repo-metric-value">{metrics.software}</div>
              <div className="asset-repo-metric-label">Total Software Assigned</div>
            </div>
            <Package size={28} className="asset-repo-metric-icon" aria-hidden />
          </div>
        </div>
        <div
          className="asset-repo-metric"
          role="button"
          tabIndex={0}
          onClick={() => onMetricClick('hardware')}
          onKeyDown={(e) => (e.key === 'Enter' ? onMetricClick('hardware') : null)}
          style={{ cursor: 'pointer' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div className="asset-repo-metric-value">{metrics.expiring}</div>
              <div className="asset-repo-metric-label">Warranty / AMC Expiring</div>
            </div>
            <RefreshCw size={28} className="asset-repo-metric-icon" aria-hidden />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading your workstation...</div>
      ) : (
        <>
          <div className="asset-repo-panel" id="system">
            <div className="asset-repo-toolbar">
              <div>
                <h3>Systems</h3>
              </div>
            </div>
            <div className="asset-repo-table-wrap">
              <table className="asset-repo-table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Asset Name</th>
                    <th>Asset ID</th>
                    <th>IP Address</th>
                    <th>Model</th>
                    <th>Operating System</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {systems.length > 0 ? (
                    systems.map((system) => (
                      <tr key={system.work_station_id}>
                        <td>System</td>
                        <td className="asset-repo-name">{system.hostname || system.asset_id || `System ${system.work_station_id}`}</td>
                        <td>{system.asset_id || '—'}</td>
                        <td>{system.ip_address || '—'}</td>
                        <td>{[system.make, system.model].filter(Boolean).join(' ') || '—'}</td>
                        <td>{[system.os_name, system.os_version].filter(Boolean).join(' ') || '—'}</td>
                        <td>
                          <StatusBadge status={system.status} />
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            <button type="button" className="btn btn-ghost btn-sm" onClick={() => openDetail(system, 'system')}>
                              <Eye size={14} /> View details
                            </button>
                            <button type="button" className="btn btn-ghost btn-sm" onClick={() => openEdit(system, 'system')}>
                              <Pencil size={14} /> Edit
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={8} className="asset-repo-empty">
                        No systems assigned to this ID.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="asset-repo-panel" id="hardware">
            <div className="asset-repo-toolbar">
              <div>
                <h3>Hardware Assets</h3>
              </div>
            </div>
            <div className="asset-repo-table-wrap">
              <table className="asset-repo-table">
                <thead>
                  <tr>
                    <th>Asset Type</th>
                    <th>Asset Name</th>
                    <th>Serial Number</th>
                    <th>Assigned Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {hardware.length > 0 ? (
                    hardware.map((item, index) => (
                      <tr key={`${item.asset_id}-${index}`}>
                        <td>{item.hardware_type || '—'}</td>
                        <td>{item.asset_name || '—'}</td>
                        <td>{item.hardware_serial_number || '—'}</td>
                        <td>{formatDate(item.assigned_date)}</td>
                        <td>
                          <StatusBadge status={item.status} />
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            <button type="button" className="btn btn-ghost btn-sm" onClick={() => openDetail(item, 'hardware')}>
                              <Eye size={14} /> View details
                            </button>
                            <button type="button" className="btn btn-ghost btn-sm" onClick={() => openEdit(item, 'hardware')}>
                              <Pencil size={14} /> Edit
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="asset-repo-empty">
                        No hardware assigned to this ID.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="asset-repo-panel" id="software">
            <div className="asset-repo-toolbar">
              <div>
                <h3>Software Assets</h3>
              </div>
            </div>
            <div className="asset-repo-table-wrap">
              <table className="asset-repo-table">
                <thead>
                  <tr>
                    <th>Software Name</th>
                    <th>Version</th>
                    <th>License Type</th>
                    <th>Expiry Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {software.length > 0 ? (
                    software.map((item, index) => (
                      <tr key={`${item.software_name}-${index}`}>
                        <td>{item.software_name || '—'}</td>
                        <td>{item.version || '—'}</td>
                        <td>{item.license_type || '—'}</td>
                        <td>{formatDate(item.expiry_date)}</td>
                        <td>
                          <StatusBadge status={item.status} />
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            <button type="button" className="btn btn-ghost btn-sm" onClick={() => openDetail(item, 'software')}>
                              <Eye size={14} /> View details
                            </button>
                            <button type="button" className="btn btn-ghost btn-sm" onClick={() => openEdit(item, 'software')}>
                              <Pencil size={14} /> Edit
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="asset-repo-empty">
                        No software assigned to this ID.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <AssetFormModal
        open={editModal.open}
        title={editModal.title}
        fields={editModal.fields || []}
        initial={editModal.row || {}}
        onClose={() => setEditModal({ open: false, type: null, row: null })}
        onSave={handleEditSave}
        wide={editModal.type === 'system'}
      />
      <DetailModal open={Boolean(detail)} onClose={() => setDetail(null)} title={detail?.title} subtitle={detail?.subtitle} sections={detail?.sections || []} />
    </>
  );
}
