/** Role-aware notification visibility (file store + API filtering). */

export function notificationMatchesRole(notification, userId, role) {
  const uid = notification.user_id;
  if (uid != null && Number(uid) !== Number(userId)) return false;

  const audience = notification.audience || 'all';
  if (audience === 'all') return true;
  if (audience === 'admin') return role === 'admin';
  if (audience === 'engineer') return role === 'admin' || role === 'service_engineer';
  if (audience === 'user') return role === 'user';
  return true;
}

export function sortNotifications(rows) {
  return [...rows].sort((a, b) => {
    const readA = a.is_read ? 1 : 0;
    const readB = b.is_read ? 1 : 0;
    if (readA !== readB) return readA - readB;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });
}

export function findUserIdByLoginId(users, loginId) {
  if (!loginId) return null;
  const u = users.find((x) => String(x.login_id) === String(loginId));
  return u?.user_id ?? null;
}
