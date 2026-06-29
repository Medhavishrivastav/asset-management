import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, ShieldCheck } from 'lucide-react';
import { api } from '../api/client';
import PageHeader from '../components/PageHeader';

export default function EngineerWarrantiesPage() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('workstations');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .getOperationsDashboard()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => load(), []);

  const rows =
    tab === 'workstations' ? data?.warrantyWorkstations || [] : data?.warrantyServers || [];

  return (
    <>
      <PageHeader title="Warranties">
        <button type="button" className="btn btn-ghost btn-sm" onClick={load}>
          <RefreshCw size={16} /> Refresh
        </button>
      </PageHeader>
      <div className="panel-card">
        <h3>
          <ShieldCheck size={18} /> Warranty status
        </h3>
        <div className="ops-tabs" style={{ marginBottom: 12 }}>
          <button type="button" className={tab === 'workstations' ? 'active' : ''} onClick={() => setTab('workstations')}>
            Workstations ({data?.warrantyWorkstations?.length || 0})
          </button>
          <button type="button" className={tab === 'servers' ? 'active' : ''} onClick={() => setTab('servers')}>
            Servers ({data?.warrantyServers?.length || 0})
          </button>
        </div>
        {loading ? (
          <div className="loading">Loading...</div>
        ) : (
          <div className="data-table-wrap">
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
                {rows.map((r, i) => (
                  <tr key={i}>
                    <td>{r.device}</td>
                    <td>{r.serial}</td>
                    <td>{r.expiry}</td>
                    <td>{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Link to="/service-call" className="btn btn-primary btn-sm" style={{ width: 'auto', marginTop: 16, display: 'inline-flex' }}>
          Warranty support request
        </Link>
      </div>
    </>
  );
}
