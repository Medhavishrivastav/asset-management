import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { RefreshCw, HardDrive, ChevronRight } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import PageHeader from '../components/PageHeader';
import DetailModal from '../components/DetailModal';
import ClickableTableRow from '../components/ClickableTableRow';
import {
  getSystemDetailSections,
  getDatacenterDetailSections,
  getSystemDetailTitle,
  getDatacenterDetailTitle,
} from '../utils/assetDetails';

export default function HardwarePage() {
  const { isAdmin, isServiceEngineer } = useAuth();
  const showDatacenter = isAdmin || isServiceEngineer;
  const [systems, setSystems] = useState([]);
  const [dc, setDc] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);

  const load = () => {
    setLoading(true);
    Promise.all([api.getSystems(), api.getDatacenter()])
      .then(([s, d]) => {
        setSystems(s.data || []);
        setDc(d.data || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => load(), []);

  const detailProps =
    detail?.kind === 'system'
      ? {
          title: getSystemDetailTitle(detail.row),
          subtitle: 'Workstation / server',
          sections: getSystemDetailSections(detail.row),
        }
      : detail?.kind === 'datacenter'
        ? {
            title: getDatacenterDetailTitle(detail.row),
            subtitle: detail.row.hardware_type || 'Data center hardware',
            sections: getDatacenterDetailSections(detail.row),
          }
        : null;

  if (!showDatacenter) {
    return <Navigate to="/systems" replace />;
  }

  return (
    <>
      <PageHeader title="Hardware">
        <button type="button" className="btn btn-ghost btn-sm" onClick={load}>
          <RefreshCw size={16} /> Refresh
        </button>
      </PageHeader>
      <p className="page-intro">
        View and manage workstations and data center hardware. Click any row for full details.
      </p>

      {loading ? (
        <div className="loading">Loading hardware...</div>
      ) : (
        <>
          <div className="panel-card">
            <h3>
              <HardDrive size={18} /> Workstations & servers ({systems.length})
            </h3>
            <p className="table-hint">Click a row to view complete asset details.</p>
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Asset ID</th>
                    <th>Hostname</th>
                    <th>Make / Model</th>
                    <th>Status</th>
                    <th aria-hidden />
                  </tr>
                </thead>
                <tbody>
                  {systems.map((r) => (
                    <ClickableTableRow
                      key={r.work_station_id}
                      onOpen={() => setDetail({ kind: 'system', row: r })}
                    >
                      <td>{r.asset_id}</td>
                      <td>{r.hostname}</td>
                      <td>
                        {r.make} {r.model}
                      </td>
                      <td>{r.status}</td>
                      <td className="detail-chevron-cell" aria-hidden>
                        <ChevronRight size={16} className="detail-chevron" />
                      </td>
                    </ClickableTableRow>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {showDatacenter && (
          <div className="panel-card">
            <h3>Data center hardware ({dc.length})</h3>
            <p className="table-hint">Click a row to view specifications, warranty, and location.</p>
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Hostname</th>
                    <th>Location</th>
                    <th aria-hidden />
                  </tr>
                </thead>
                <tbody>
                  {dc.map((r) => (
                    <ClickableTableRow
                      key={r.hardware_id}
                      onOpen={() => setDetail({ kind: 'datacenter', row: r })}
                    >
                      <td>{r.hardware_type}</td>
                      <td>{r.hardware_hostname}</td>
                      <td>{r.location}</td>
                      <td className="detail-chevron-cell" aria-hidden>
                        <ChevronRight size={16} className="detail-chevron" />
                      </td>
                    </ClickableTableRow>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          )}
        </>
      )}

      <DetailModal open={Boolean(detail)} onClose={() => setDetail(null)} {...(detailProps || {})} />
    </>
  );
}
