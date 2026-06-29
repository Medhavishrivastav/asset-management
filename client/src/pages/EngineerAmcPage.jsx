import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { RefreshCw, Wrench } from 'lucide-react';
import { api } from '../api/client';
import OptionsButton from '../components/OptionsButton';
import PageHeader from '../components/PageHeader';

export default function EngineerAmcPage() {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .getOperationsDashboard()
      .then((d) => setRows(d?.amcStatus || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => load(), []);

  return (
    <>
      <PageHeader title="AMCs">
        <button type="button" className="btn btn-ghost btn-sm" onClick={load}>
          <RefreshCw size={16} /> Refresh
        </button>
      </PageHeader>
      <div className="panel-card">
        <h3>
          <Wrench size={18} /> AMC status
        </h3>
        {loading ? (
          <div className="loading">Loading...</div>
        ) : (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Vendor</th>
                  <th>Type</th>
                  <th>Expiry</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>
                    <td>{r.vendor}</td>
                    <td>{r.type}</td>
                    <td>{r.expiry}</td>
                    <td>{r.status}</td>
                    <td>
                      <OptionsButton
                        options={[
                          { label: 'View assets', onClick: () => navigate('/systems') },
                          { label: 'Create renewal request', onClick: () => navigate('/service-call') },
                        ]}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Link to="/service-call" className="btn btn-primary btn-sm" style={{ width: 'auto', marginTop: 16, display: 'inline-flex' }}>
          Request AMC renewal
        </Link>
      </div>
    </>
  );
}
