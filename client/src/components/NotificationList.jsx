import { AlertTriangle, Info, CheckCircle, XCircle, ExternalLink } from 'lucide-react';
import { formatDateTimeMedium } from '../utils/dateTime';

const severityIcon = {
  critical: XCircle,
  warning: AlertTriangle,
  info: Info,
  success: CheckCircle,
};

/**
 * Shared notification rows for bell dropdown and full page.
 */
export default function NotificationList({
  items,
  emptyMessage = 'No notifications',
  compact = false,
  showActionHint = true,
  onItemActivate,
}) {
  if (!items.length) {
    return <div className="empty-state">{emptyMessage}</div>;
  }

  return (
    <>
      {items.map((n) => {
        const Icon = severityIcon[n.severity] || Info;
        const hasLink = Boolean(n.action_url);

        return (
          <div
            key={n.notification_id}
            className={`notif-item ${!n.is_read ? 'unread' : ''} ${hasLink ? 'notif-item-actionable' : ''}`}
            onClick={() => onItemActivate?.(n)}
            onKeyDown={(e) => e.key === 'Enter' && onItemActivate?.(n)}
            role="button"
            tabIndex={0}
          >
            <div className={`notif-item-icon ${n.severity}`}>
              <Icon size={compact ? 18 : 20} />
            </div>
            <div className="notif-item-body">
              <strong>{n.title}</strong>
              <p>{n.message}</p>
              <time>
                {n.category}
                {' · '}
                {formatDateTimeMedium(n.created_at)}
                {!n.is_read && ' · Unread'}
              </time>
              {showActionHint && hasLink && (
                <span className="notif-item-link-hint">
                  <ExternalLink size={12} /> Open related page
                </span>
              )}
            </div>
          </div>
        );
      })}
    </>
  );
}
