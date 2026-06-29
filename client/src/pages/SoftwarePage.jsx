import { useEffect, useState, useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import { RefreshCw, Package, ChevronRight } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { buildUserSoftwareRows } from '../utils/userSoftwareInventory';
import PageHeader from '../components/PageHeader';
import DetailModal from '../components/DetailModal';
import ClickableTableRow from '../components/ClickableTableRow';
import { getSoftwareDetailSections, getSoftwareDetailTitle } from '../utils/assetDetails';

export default function SoftwarePage() {
  const { isAdmin, isServiceEngineer } = useAuth();
  const isEmployeePortal = !isAdmin && !isServiceEngineer;
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      api.getSystems(),
      api.getSoftwareInventory().catch(() => ({ data: [] })),
    ])
      .then(([sysRes, swRes]) => {
        setRows(buildUserSoftwareRows(sysRes.data, swRes.data, false));
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => load(), [load]);

  if (isEmployeePortal) {
    return <Navigate to="/systems" replace />;
  }

  const detailRow = detail;
  const detailProps = detailRow
    ? {
        title: getSoftwareDetailTitle(detailRow),
        subtitle:
          detailRow.type === 'sam'
            ? 'Software catalog (SAM)'
            : detailRow.type === 'workstation'
              ? 'Installed on workstation'
              : 'Organization package',
        sections: getSoftwareDetailSections(detailRow),
      }
    : null;

  return (
    <>
      <PageHeader title={isEmployeePortal ? 'My Software' : 'Software'}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={load}>
          <RefreshCw size={16} /> Refresh
        </button>
      </PageHeader>
      <div className="panel-card">
        <h3>
          <Package size={18} /> {isEmployeePortal ? 'Software on my workstation' : 'Software inventory'} ({rows.length})
        </h3>
        {!isEmployeePortal && (
          <p className="table-hint">
            Click any row for versions, vendor, support contacts, and host details.
          </p>
        )}
        {loading ? (
          <div className="loading">Loading software inventory...</div>
        ) : (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Software</th>
                  <th>Version</th>
                  <th>License / reference</th>
                  <th>Host / vendor</th>
                  <th aria-hidden />
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <ClickableTableRow key={r.id} onOpen={() => setDetail(r)}>
                    <td>{r.name}</td>
                    <td>{r.version}</td>
                    <td>{r.license}</td>
                    <td>{r.host}</td>
                    <td className="detail-chevron-cell" aria-hidden>
                      <ChevronRight size={16} className="detail-chevron" />
                    </td>
                  </ClickableTableRow>
                ))}
              </tbody>
            </table>
            {rows.length === 0 && <div className="empty-state">No software records found.</div>}
          </div>
        )}
      </div>

      <DetailModal open={Boolean(detail)} onClose={() => setDetail(null)} {...(detailProps || {})} />
    </>
  );
}
