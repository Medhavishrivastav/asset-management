/** Format: Saturday · 23 May 2026 · 10:30:45 AM */
export function formatLiveDateTime(date = new Date(), { showSeconds = true } = {}) {
  const d = toDate(date);
  if (!d) return '—';

  const weekday = d.toLocaleDateString(undefined, { weekday: 'long' });
  const datePart = d.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const timePart = d.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: showSeconds ? '2-digit' : undefined,
  });

  return `${weekday} · ${datePart} · ${timePart}`;
}

/** Format: Sat, 23 May 2026, 10:30 AM */
export function formatDateTimeMedium(date) {
  const d = toDate(date);
  if (!d) return '—';

  return d.toLocaleString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Time only for charts / compact */
export function formatTimeOnly(date) {
  const d = toDate(date);
  if (!d) return '—';
  return d.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function toDate(value) {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}
