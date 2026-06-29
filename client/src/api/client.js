const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('auth_token');
}

export function setToken(token) {
  if (token) localStorage.setItem('auth_token', token);
  else localStorage.removeItem('auth_token');
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem('auth_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredUser(user) {
  if (user) localStorage.setItem('auth_user', JSON.stringify(user));
  else localStorage.removeItem('auth_user');
}

async function request(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  login: (loginId, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ loginId, password }),
    }),

  logout: () => request('/auth/logout', { method: 'POST' }),

  me: () => request('/auth/me'),

  updateProfile: (body) =>
    request('/auth/profile', { method: 'PATCH', body: JSON.stringify(body) }),

  getSystems: () => request('/systems'),
  getSystem: (id) => request(`/systems/${id}`),
  createSystem: (body) => request('/systems', { method: 'POST', body: JSON.stringify(body) }),
  updateSystem: (id, body) => request(`/systems/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteSystem: (id) => request(`/systems/${id}`, { method: 'DELETE' }),

  getMyWorkstationSystems: () => request('/my-workstation/systems'),
  getMyWorkstationHardware: () => request('/my-workstation/hardware'),
  getMyWorkstationSoftware: () => request('/my-workstation/software'),
  updateMyWorkstationSystem: (id, body) => request(`/my-workstation/systems/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  updateMyWorkstationHardware: (id, body) => request(`/my-workstation/hardware/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  updateMyWorkstationSoftware: (id, body) => request(`/my-workstation/software/${id}`, { method: 'PUT', body: JSON.stringify(body) }),

  getDatacenter: () => request('/datacenter-hardware'),
  getSoftwareInventory: () => request('/software/inventory'),
  createSoftware: (body) => request('/software', { method: 'POST', body: JSON.stringify(body) }),
  updateSoftware: (id, body) => request(`/software/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteSoftware: (id) => request(`/software/${id}`, { method: 'DELETE' }),

  getKnowledge: () => request('/knowledge'),
  createKnowledge: (body) => request('/knowledge', { method: 'POST', body: JSON.stringify(body) }),
  updateKnowledge: (id, body) => request(`/knowledge/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteKnowledge: (id) => request(`/knowledge/${id}`, { method: 'DELETE' }),
  createDatacenter: (body) =>
    request('/datacenter-hardware', { method: 'POST', body: JSON.stringify(body) }),
  updateDatacenter: (id, body) =>
    request(`/datacenter-hardware/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteDatacenter: (id) => request(`/datacenter-hardware/${id}`, { method: 'DELETE' }),

  getDashboardSummary: () => request('/dashboard/summary'),
  getDashboardCharts: () => request('/dashboard/charts'),
  getSystemHealth: () => request('/dashboard/health'),
  getOperationsDashboard: () => request('/dashboard/operations'),
  getNotifications: () => request('/notifications'),
  markNotificationRead: (id) => request(`/notifications/${id}/read`, { method: 'POST' }),
  markAllNotificationsRead: () => request('/notifications/read-all', { method: 'POST' }),

  getApprovals: (status) => request(`/approvals${status ? `?status=${status}` : ''}`),
  createApproval: (body) => request('/approvals', { method: 'POST', body: JSON.stringify(body) }),
  approveRequest: (id) => request(`/approvals/${id}/approve`, { method: 'POST' }),
  rejectRequest: (id) => request(`/approvals/${id}/reject`, { method: 'POST' }),

  getAdminControl: () => request('/admin/control'),
  getAdminUsers: () => request('/admin/users'),
};
