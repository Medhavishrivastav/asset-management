import { useState, useEffect, useRef } from 'react';
import { Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../hooks/useNotifications';
import NotificationList from './NotificationList';

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();
  const { items, unread, load, markRead } = useNotifications({ pollMs: 20000 });

  useEffect(() => {
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const handleItemActivate = async (n) => {
    if (!n.is_read) {
      try {
        await markRead(n.notification_id);
      } catch {
        /* ignore */
      }
    }
    setOpen(false);
    if (n.action_url) {
      navigate(n.action_url);
    } else {
      navigate('/notifications');
    }
  };

  const preview = items.slice(0, 10);

  return (
    <div className="notif-wrapper" ref={ref}>
      <button
        type="button"
        className="notif-bell"
        onClick={() => {
          setOpen(!open);
          if (!open) load();
        }}
        aria-label="Notifications"
        aria-expanded={open}
      >
        <Bell size={20} />
        {unread > 0 && <span className="bell-count">{unread > 9 ? '9+' : unread}</span>}
      </button>

      {open && (
        <div className="notif-dropdown">
          <div className="notif-dropdown-header">
            <div>
              <h4>Notifications</h4>
              {unread > 0 && <span className="notif-dropdown-sub">{unread} unread</span>}
            </div>
            <div className="notif-dropdown-actions">
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setOpen(false);
                  navigate('/notifications');
                }}
              >
                View all
              </button>
            </div>
          </div>
          <div className="notif-list">
            <NotificationList
              items={preview}
              compact
              emptyMessage="No notifications for your role"
              onItemActivate={handleItemActivate}
            />
          </div>
          {items.length > 10 && (
            <div className="notif-dropdown-footer">
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ width: '100%' }}
                onClick={() => {
                  setOpen(false);
                  navigate('/notifications');
                }}
              >
                Show {items.length - 10} more
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
