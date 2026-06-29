import { useState } from 'react';
import { Send } from 'lucide-react';
import PageHeader from '../components/PageHeader';

export default function FeedbackPage() {
  const [rating, setRating] = useState('4');
  const [comments, setComments] = useState('');
  const [msg, setMsg] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setMsg('Thank you — your feedback has been recorded.');
    setComments('');
  };

  return (
    <>
      <PageHeader title="Feedback" />
      <div className="panel-card">
        {msg && <div className="toast-msg">{msg}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="rating">Overall satisfaction</label>
            <select id="rating" className="filter-select" value={rating} onChange={(e) => setRating(e.target.value)}>
              <option value="5">5 — Excellent</option>
              <option value="4">4 — Good</option>
              <option value="3">3 — Average</option>
              <option value="2">2 — Poor</option>
              <option value="1">1 — Very poor</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="comments">Comments</label>
            <textarea
              id="comments"
              rows={5}
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="Tell us how we can improve IT support..."
              style={{ width: '100%', padding: 12, borderRadius: 8, border: '1px solid var(--border)' }}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: 'auto' }}>
            <Send size={16} /> Submit feedback
          </button>
        </form>
      </div>
    </>
  );
}
