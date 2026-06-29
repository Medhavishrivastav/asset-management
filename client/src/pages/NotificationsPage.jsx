import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw, CheckCheck } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import NotificationList from '../components/NotificationList';
import { useNotifications } from '../hooks/useNotifications';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'critical', label: 'Critical' },
  { id: 'warning', label: 'Warnings' },
];

export default function NotificationsPage() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('all');
  const [busy, setBusy] = useState(false);
  const { items, unread, loading, load, markRead, markAllRead } = useNotifications({ pollMs: 0 });

  const filtered = useMemo(() => {
    if (filter === 'unread') return items.filter((n) => !n.is_read);
    if (filter === 'critical' || filter === 'warning') {
      return items.filter((n) => n.severity === filter);
    }
    return items;
  }, [items, filter]);

  const handleItemActivate = async (n) => {
    if (!n.is_read) await markRead(n.notification_id);
    if (n.action_url) navigate(n.action_url);
  };

  const handleMarkAll = async () => {
    setBusy(true);
    try {
      await markAllRead();
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Notifications">
        <div className="notif-page-actions">
          {unread > 0 && (
            <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={handleMarkAll}>
              <CheckCheck size={16} /> Mark all read
            </button>
          )}
          <button type="button" className="btn btn-ghost btn-sm" onClick={load}>
            <RefreshCw size={16} /> Refresh
          </button>
        </div>
      </PageHeader>

      <div className="notif-filter-bar">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            className={`notif-filter-btn ${filter === f.id ? 'active' : ''}`}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
            {f.id === 'unread' && unread > 0 ? ` (${unread})` : ''}
          </button>
        ))}
      </div>

      <div className="panel-card">
        {loading ? (
          <div className="loading">Loading notifications...</div>
        ) : (
          <div className="notif-list notif-list-page">
            <NotificationList
              items={filtered}
              showActionHint
              emptyMessage={
                filter === 'unread'
                  ? 'No unread notifications'
                  : 'No notifications match this filter'
              }
              onItemActivate={handleItemActivate}
            />
          </div>
        )}
      </div>

      <p className="notif-page-hint">
        Click a notification to mark it read and open the related page (systems, approvals, service call, etc.).
      </p>
    </>
  );
}
