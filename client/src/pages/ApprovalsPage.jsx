import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, RefreshCw, Clock, Plus } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import OptionsButton from '../components/OptionsButton';
import PageHeader from '../components/PageHeader';
import { formatDateTimeMedium } from '../utils/dateTime';

const typeLabels = {
  amc_renewal: 'AMC Renewal',
  asset_change: 'Asset Change',
  warranty: 'Warranty',
  general: 'General',
};

function StatusBadge({ status }) {
  const map = {
    pending: 'warning',
    approved: 'live',
    rejected: 'critical',
  };
  return <span className={`badge badge-${map[status] || 'info'}`}>{status}</span>;
}

export default function ApprovalsPage() {
  const { isAdmin, isServiceEngineer } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const canReview = isAdmin || isServiceEngineer;

  const load = () => {
    setLoading(true);
    api
      .getApprovals(filter || undefined)
      .then((res) => setItems(res.data || []))
      .catch((e) => setMsg(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => load(), [filter]);

  const handleReview = async (id, action) => {
    try {
      if (action === 'approve') await api.approveRequest(id);
      else await api.rejectRequest(id);
      setMsg(action === 'approve' ? 'Approved successfully' : 'Rejected');
      load();
    } catch (e) {
      setMsg(e.message);
    }
  };

  const title = isAdmin ? 'Approvals (Admin)' : isServiceEngineer ? 'Service Calls' : 'My Requests';

  return (
    <>
      <PageHeader title={title}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <select
            className="filter-select"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="">All</option>
          </select>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            style={{ width: 'auto' }}
            onClick={() => navigate('/service-call')}
          >
            <Plus size={16} /> {isServiceEngineer || isAdmin ? 'Create call' : 'New request'}
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={load}>
            <RefreshCw size={16} /> Refresh
          </button>
        </div>
      </PageHeader>

      {msg && <div className="toast-msg">{msg}</div>}

      <div className="panel-card">
        {loading ? (
          <div className="loading">Loading...</div>
        ) : items.length === 0 ? (
          <div className="empty-state">No {filter || ''} requests</div>
        ) : (
          <div className="approval-list">
            {items.map((a) => (
              <div key={a.approval_id} className="approval-card">
                <div className="approval-card-head">
                  <div>
                    <span className="approval-type">{typeLabels[a.type] || a.type}</span>
                    <h4>{a.title}</h4>
                    <p>{a.description}</p>
                  </div>
                  <span className="approval-status-wrap">
                    <StatusBadge status={a.status} />
                  </span>
                </div>
                <div className="approval-meta">
                  <Clock size={14} />
                  <span>
                    Requested by {a.requested_by_name || a.requested_by} ·{' '}
                    {formatDateTimeMedium(a.created_at)}
                  </span>
                </div>
                <div className="approval-actions" style={{ flexWrap: 'wrap', gap: 8 }}>
                  <OptionsButton
                    label="Options"
                    options={[
                      { label: 'View details', onClick: () => navigate('/notifications') },
                      { label: 'Add note', onClick: () => navigate('/notifications') },
                      { label: 'Escalate', onClick: () => navigate('/notifications') },
                    ]}
                  />
                  {canReview && a.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        className="btn btn-approve"
                        onClick={() => handleReview(a.approval_id, 'approve')}
                      >
                        <CheckCircle size={16} /> Approve
                      </button>
                      <button
                        type="button"
                        className="btn btn-reject"
                        onClick={() => handleReview(a.approval_id, 'reject')}
                      >
                        <XCircle size={16} /> Reject
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
