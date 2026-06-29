import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { api } from '../../api/client';
import PageHeader from '../../components/PageHeader';

function StatusPill({ status }) {
  const map = { Live: 'live', Expired: 'critical', 'Need Action': 'warning' };
  return <span className={`badge badge-${map[status] || 'info'}`}>{status}</span>;
}

export default function AdminAmcWarrantyPage() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('amc');
  const [warrantyTab, setWarrantyTab] = useState('workstations');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .getOperationsDashboard()
      .then(setData)
      .finally(() => setLoading(false));
  };

  useEffect(() => load(), []);

  const warrantyRows =
    warrantyTab === 'workstations' ? data?.warrantyWorkstations || [] : data?.warrantyServers || [];

  return (
    <>
      <PageHeader title="AMCs & Warranty">
        <button type="button" className="btn btn-ghost btn-sm" onClick={load}>
          <RefreshCw size={16} /> Refresh
        </button>
      </PageHeader>

      <div className="ops-tabs" style={{ marginBottom: 16 }}>
        <button type="button" className={tab === 'amc' ? 'active' : ''} onClick={() => setTab('amc')}>
          AMC status
        </button>
        <button type="button" className={tab === 'warranty' ? 'active' : ''} onClick={() => setTab('warranty')}>
          Warranty status
        </button>
      </div>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : tab === 'amc' ? (
        <div className="panel-card">
          <h3>AMC contracts</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Vendor</th>
                <th>Type</th>
                <th>Expiry</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {(data?.amcStatus || []).map((r, i) => (
                <tr key={i}>
                  <td>{r.vendor}</td>
                  <td>{r.type}</td>
                  <td>{r.expiry}</td>
                  <td>
                    <StatusPill status={r.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="panel-card">
          <div className="ops-tabs" style={{ marginBottom: 12 }}>
            <button
              type="button"
              className={warrantyTab === 'workstations' ? 'active' : ''}
              onClick={() => setWarrantyTab('workstations')}
            >
              Workstations
            </button>
            <button
              type="button"
              className={warrantyTab === 'servers' ? 'active' : ''}
              onClick={() => setWarrantyTab('servers')}
            >
              Servers
            </button>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Device</th>
                <th>Serial</th>
                <th>Expiry</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {warrantyRows.map((r, i) => (
                <tr key={i}>
                  <td>{r.device}</td>
                  <td>{r.serial}</td>
                  <td>{r.expiry}</td>
                  <td>
                    <StatusPill status={r.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
