import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import PageHeader from '../components/PageHeader';

export default function ServiceCallPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('general');
  const [msg, setMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMsg('');
    try {
      await api.createApproval({
        type,
        title,
        description,
        requested_by: user?.loginId,
        requested_by_name: user?.displayName,
      });
      setMsg('Service call submitted. Track it under My Requests.');
      setTimeout(() => navigate('/approvals'), 1500);
    } catch (err) {
      setMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageHeader title="Create service call" />
      <div className="panel-card">
        {msg && <div className="toast-msg">{msg}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="type">Type</label>
            <select id="type" className="filter-select" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="general">General IT support</option>
              <option value="asset_change">Asset change</option>
              <option value="warranty">Warranty</option>
              <option value="amc_renewal">AMC renewal</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="title">Subject</label>
            <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              style={{ width: '100%', padding: 12, borderRadius: 8, border: '1px solid var(--border)' }}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: 'auto' }} disabled={submitting}>
            <Send size={16} />
            {submitting ? 'Submitting...' : 'Submit service call'}
          </button>
        </form>
      </div>
    </>
  );
}
