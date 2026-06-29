import { useEffect, useState } from 'react';
import { formatLiveDateTime } from '../utils/dateTime';

/**
 * Live clock — day, date, and time (updates every second).
 * variant: full (default) | compact | inline
 */
export default function LiveDateTime({ className = '', variant = 'full', showSeconds = true }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const text = formatLiveDateTime(now, { showSeconds });

  if (variant === 'inline') {
    return <span className={`live-datetime live-datetime-inline ${className}`}>{text}</span>;
  }

  if (variant === 'header') {
    const d = now;
    const short = `${d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: '2-digit' })} · ${d.toLocaleTimeString(undefined, {
      hour: '2-digit',
      minute: '2-digit',
      second: showSeconds ? '2-digit' : undefined,
    })}`;
    return <span className={`live-datetime live-datetime-header ${className}`}>{short}</span>;
  }

  if (variant === 'compact') {
    const d = now;
    return (
      <div className={`live-datetime live-datetime-compact ${className}`}>
        <span className="live-datetime-day">{d.toLocaleDateString(undefined, { weekday: 'long' })}</span>
        <span className="live-datetime-date">
          {d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
        </span>
        <span className="live-datetime-time">
          {d.toLocaleTimeString(undefined, {
            hour: '2-digit',
            minute: '2-digit',
            second: showSeconds ? '2-digit' : undefined,
          })}
        </span>
      </div>
    );
  }

  return <div className={`live-datetime live-datetime-full ${className}`}>{text}</div>;
}
