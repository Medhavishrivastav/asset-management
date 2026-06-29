import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client';

export function useNotifications({ pollMs = 30000, enabled = true } = {}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    if (!enabled) {
      setLoading(false);
      return Promise.resolve([]);
    }
    return api
      .getNotifications()
      .then((res) => {
        const rows = res.data || [];
        setItems(rows);
        return rows;
      })
      .catch(() => {
        setItems([]);
        return [];
      })
      .finally(() => setLoading(false));
  }, [enabled]);

  useEffect(() => {
    load();
    if (!enabled || !pollMs) return undefined;
    const id = setInterval(load, pollMs);
    return () => clearInterval(id);
  }, [load, pollMs, enabled]);

  const unread = items.filter((n) => !n.is_read).length;

  const markRead = async (id) => {
    await api.markNotificationRead(id);
    setItems((prev) => prev.map((n) => (n.notification_id === id ? { ...n, is_read: 1 } : n)));
  };

  const markAllRead = async () => {
    const res = await api.markAllNotificationsRead();
    setItems((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
    return res;
  };

  return { items, unread, loading, load, markRead, markAllRead };
}
