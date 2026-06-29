import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  findUserIdByLoginId,
  notificationMatchesRole,
  sortNotifications,
} from '../notificationHelpers.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STORE_PATH = path.join(__dirname, '..', 'data', 'store.json');
const DEFAULT_PATH = path.join(__dirname, '..', 'data', 'defaultStore.json');

function load() {
  if (!fs.existsSync(STORE_PATH)) {
    fs.mkdirSync(path.dirname(STORE_PATH), { recursive: true });
    fs.copyFileSync(DEFAULT_PATH, STORE_PATH);
  }
  const db = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
  const defaults = JSON.parse(fs.readFileSync(DEFAULT_PATH, 'utf8'));
  let changed = false;
  if (!db.approvals?.length) {
    db.approvals = defaults.approvals || [];
    db.nextApprovalId = defaults.nextApprovalId || 4;
    changed = true;
  }
  if (!db.nextSystemId) {
    db.nextSystemId = defaults.nextSystemId || 4;
    changed = true;
  }
  if (!db.nextHardwareId) {
    db.nextHardwareId = defaults.nextHardwareId || 3;
    changed = true;
  }
  if ((db.notifications?.length || 0) < 8 && defaults.notifications?.length) {
    db.notifications = defaults.notifications;
    db.nextNotificationId = defaults.nextNotificationId || db.nextNotificationId || 20;
    changed = true;
  }
  if (!db.knowledge_articles?.length && defaults.knowledge_articles?.length) {
    db.knowledge_articles = defaults.knowledge_articles;
    db.nextArticleId = defaults.nextArticleId || 6;
    changed = true;
  }
  if (!db.nextArticleId) {
    db.nextArticleId = defaults.nextArticleId || 6;
    changed = true;
  }
  if (changed) save(db);
  return db;
}

function save(data) {
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf8');
}

export function fileLogin(loginId, password, role) {
  const db = load();
  let user = db.users.find((u) => u.login_id === loginId);
  const displayName =
    role === 'admin'
      ? 'Administrator'
      : role === 'service_engineer'
        ? 'Super Admin'
        : `User ${loginId}`;
  if (!user) {
    user = {
      user_id: db.nextUserId++,
      login_id: loginId,
      display_name: displayName,
      password,
      role,
    };
    db.users.push(user);
    save(db);
  } else {
    user.role = role;
    if (role === 'admin') {
      user.display_name = 'Administrator';
    } else if (role === 'service_engineer') {
      user.display_name = 'Super Admin';
    }
    save(db);
  }
  return { ...user, role };
}

export function fileGetSystems() {
  const db = load();
  return db.systems.map((s) => {
    const owner = db.users.find((u) => u.user_id === s.current_user_id);
    return {
      ...s,
      assigned_user_name: owner?.display_name,
      employee_id: owner?.login_id || null,
    };
  });
}

export function fileSystemsForAuth(auth) {
  const rows = fileGetSystems();
  if (!auth || auth.role === 'admin' || auth.role === 'service_engineer') return rows;
  const uid = Number(auth.sub);
  return rows.filter((s) => Number(s.current_user_id) === uid);
}

export function fileGetMyWorkstationHardware(auth) {
  const systems = fileSystemsForAuth(auth);
  return systems.map((system) => ({
    hardware_type: [system.make, system.model].filter(Boolean).join(' ') || 'Workstation',
    asset_name: system.hostname || system.asset_id || `Workstation ${system.work_station_id}`,
    asset_id: system.asset_id || `SYS-${system.work_station_id}`,
    hardware_serial_number: system.serial_number || null,
    assigned_date: system.created_at || null,
    status: system.status || 'Live',
    warranty_expiry_date: system.warranty_expiry_date || null,
    amc_expiry_date: system.amc_expiry_date || null,
    raw: system,
  }));
}

export function fileGetMyWorkstationSoftware(auth) {
  const systems = fileSystemsForAuth(auth);
  const extraSoftware = [
    {
      name: 'Microsoft 365',
      version: 'Current channel',
      license_type: 'Enterprise',
      expiry_date: null,
      status: 'Active',
      category: 'Productivity',
    },
    {
      name: 'Symantec Endpoint Protection',
      version: '14.3',
      license_type: 'Corporate',
      expiry_date: null,
      status: 'Active',
      category: 'Security',
    },
    {
      name: 'SAP GUI',
      version: '8.0',
      license_type: 'ONGC standard',
      expiry_date: null,
      status: 'Active',
      category: 'Business',
    },
    {
      name: 'Google Chrome',
      version: '125.0',
      license_type: 'Standard',
      expiry_date: null,
      status: 'Active',
      category: 'Browser',
    },
    {
      name: 'Zoom Workplace',
      version: '6.0',
      license_type: 'Licensed',
      expiry_date: null,
      status: 'Active',
      category: 'Collaboration',
    },
  ];

  return systems.flatMap((system) => {
    const host = system.hostname || system.asset_id || `Workstation ${system.work_station_id}`;
    const osRow = {
      type: 'Software',
      software_name: system.os_name ? `${system.os_name}${system.os_version ? ` ${system.os_version}` : ''}` : 'Operating system',
      version: system.os_version || '—',
      license_type: system.asset_id ? `Asset ${system.asset_id}` : 'Workstation',
      expiry_date: system.amc_expiry_date || system.warranty_expiry_date || null,
      status: system.status || 'Live',
      host,
      category: 'Operating system',
      raw: system,
    };

    const packageRows = extraSoftware.map((pkg, index) => ({
      type: 'Software',
      software_name: pkg.name,
      version: pkg.version,
      license_type: pkg.license_type,
      expiry_date: pkg.expiry_date,
      status: pkg.status,
      host,
      category: pkg.category,
      raw: system,
      id: `pkg-${system.work_station_id}-${index}`,
    }));

    return [osRow, ...packageRows];
  });
}

export function fileGetDatacenter() {
  return load().data_center_hardware;
}

export function fileGetNotifications(userId, role = 'user') {
  const db = load();
  const rows = (db.notifications || []).filter((n) => notificationMatchesRole(n, userId, role));
  return sortNotifications(rows);
}

export function fileMarkNotificationRead(id) {
  const db = load();
  const n = db.notifications.find((x) => x.notification_id === Number(id));
  if (n) n.is_read = 1;
  save(db);
}

export function fileMarkAllNotificationsRead(userId, role = 'user') {
  const db = load();
  let count = 0;
  for (const n of db.notifications || []) {
    if (!notificationMatchesRole(n, userId, role) || n.is_read) continue;
    n.is_read = 1;
    count += 1;
  }
  save(db);
  return { marked: count };
}

export function fileCreateNotification(payload) {
  const db = load();
  if (!db.notifications) db.notifications = [];
  if (!db.nextNotificationId) db.nextNotificationId = 1;
  const item = {
    notification_id: db.nextNotificationId++,
    user_id: payload.user_id ?? null,
    title: payload.title || 'Notification',
    message: payload.message || '',
    severity: payload.severity || 'info',
    category: payload.category || 'system',
    audience: payload.audience || 'all',
    action_url: payload.action_url || null,
    is_read: 0,
    created_at: new Date().toISOString(),
  };
  db.notifications.push(item);
  save(db);
  return item;
}

export function fileDashboardSummary(auth = null) {
  const db = load();
  const systems = fileSystemsForAuth(auth);
  const systemsLive = systems.filter((s) => s.status === 'live').length;
  const systemsInactive = systems.length - systemsLive;
  const live = systems.filter((s) => s.status === 'live');
  const avgCpu =
    live.length > 0
      ? Math.round((live.reduce((a, s) => a + (Number(s.cpu_usage_percent) || 0), 0) / live.length) * 10) / 10
      : 0;
  const temps = live.filter((s) => Number(s.temperature) > 0);
  const avgTemp =
    temps.length > 0
      ? Math.round((temps.reduce((a, s) => a + Number(s.temperature), 0) / temps.length) * 10) / 10
      : 0;
  const unread = db.notifications.filter((n) => !n.is_read && notificationMatchesRole(n, null, 'admin')).length;
  const dcCount =
    auth && auth.role !== 'admin' && auth.role !== 'service_engineer' ? 0 : db.data_center_hardware.length;

  return {
    systemsTotal: systems.length,
    systemsLive,
    systemsInactive,
    datacenterTotal: dcCount,
    totalAssets: systems.length + dcCount,
    unreadNotifications: unread,
    avgCpuUsage: avgCpu,
    avgTemperature: avgTemp,
    networkHealth: systemsInactive > 0 ? 'Warning' : 'Healthy',
  };
}

export function fileDashboardCharts(auth = null) {
  const db = load();
  const systems = fileSystemsForAuth(auth);
  const statusMap = {};
  systems.forEach((s) => {
    const k = s.status || 'unknown';
    statusMap[k] = (statusMap[k] || 0) + 1;
  });
  const statusDistribution = Object.entries(statusMap).map(([name, value]) => ({ name, value }));

  const resourceUsage = systems
    .filter((s) => s.status === 'live')
    .map((s) => ({
      name: s.hostname,
      cpu: s.cpu_usage_percent,
      ram: s.ram_usage_percent,
      disk: s.disk_usage_percent,
    }))
    .slice(0, 8);

  const typeMap = {};
  const showDc = !auth || auth.role === 'admin' || auth.role === 'service_engineer';
  if (showDc) {
    db.data_center_hardware.forEach((h) => {
      const k = h.hardware_type || 'Other';
      typeMap[k] = (typeMap[k] || 0) + 1;
    });
  }
  const hardwareTypes = Object.entries(typeMap).map(([name, value]) => ({ name, value }));

  const bandwidth = [];
  for (let i = 23; i >= 0; i--) {
    const d = new Date(Date.now() - i * 3600000);
    bandwidth.push({
      time: d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
      inbound: Math.round(40 + Math.random() * 80),
      outbound: Math.round(25 + Math.random() * 60),
    });
  }

  return { statusDistribution, resourceUsage, hardwareTypes, bandwidth };
}

function expiryStatus(dateStr) {
  if (!dateStr) return 'Need Action';
  const d = new Date(dateStr);
  const now = new Date();
  if (d < now) return 'Expired';
  const days = (d - now) / (86400000);
  if (days < 60) return 'Need Action';
  return 'Live';
}

export function fileGetOperationsDashboard() {
  const db = load();
  const summary = fileDashboardSummary();
  const charts = fileDashboardCharts();

  const servers = db.systems.filter((s) => (s.hostname || '').toUpperCase().includes('SERVER'));
  const workstations = db.systems.filter((s) => !servers.includes(s));

  const topology = {
    core: { id: 'core', label: 'CORE SWITCH', status: 'live', temp: 28 },
    servers: servers.map((s) => ({
      id: s.work_station_id,
      label: s.hostname || s.asset_id,
      status: s.status === 'live' ? (Number(s.temperature) > 35 ? 'warning' : 'live') : 'dead',
      temp: Number(s.temperature) || 0,
    })),
    workstations: workstations.map((s) => ({
      id: s.work_station_id,
      label: s.hostname || s.asset_id,
      status: s.status === 'live' ? (Number(s.cpu_usage_percent) > 80 ? 'warning' : 'live') : 'dead',
      temp: Number(s.temperature) || 0,
    })),
  };

  const topBandwidth = db.systems
    .filter((s) => s.hostname)
    .map((s, i) => {
      const inbound = Math.round(20 + (Number(s.cpu_usage_percent) || 30) * 2.5 + Math.random() * 15);
      const outbound = Math.round(15 + (Number(s.ram_usage_percent) || 25) * 1.8 + Math.random() * 10);
      return {
        rank: i + 1,
        name: s.hostname,
        inbound,
        outbound,
        total: inbound + outbound,
      };
    })
    .sort((a, b) => b.total - a.total)
    .slice(0, 10)
    .map((r, i) => ({ ...r, rank: i + 1 }));

  const amcStatus = [
    ...db.systems.filter((s) => s.amc_expiry_date).slice(0, 3).map((s) => ({
      vendor: s.make || 'Dell',
      type: 'Workstation',
      expiry: s.amc_expiry_date,
      status: expiryStatus(s.amc_expiry_date),
    })),
    ...db.data_center_hardware.slice(0, 3).map((h) => ({
      vendor: h.hardware_make || 'Cisco',
      type: h.hardware_type || 'Network',
      expiry: h.amc_expiry_date || '2026-12-31',
      status: expiryStatus(h.amc_expiry_date),
    })),
  ];

  const warrantyWorkstations = workstations.map((s) => ({
    device: s.hostname || s.asset_id,
    serial: s.serial_number || '—',
    expiry: s.warranty_expiry_date || '—',
    status: expiryStatus(s.warranty_expiry_date),
  }));

  const warrantyServers = servers.map((s) => ({
    device: s.hostname || s.asset_id,
    serial: s.serial_number || '—',
    expiry: s.warranty_expiry_date || '—',
    status: expiryStatus(s.warranty_expiry_date),
  }));

  const criticalEvents = (db.notifications || []).slice(0, 8).map((n) => ({
    time: new Date(n.created_at).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
    message: n.title,
    device: n.category,
    severity: n.severity === 'critical' ? 'Critical' : n.severity === 'warning' ? 'Warning' : 'Info',
  }));

  const networkEvents = [
    ...db.systems
      .filter((s) => s.status !== 'live')
      .map((s) => ({
        time: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
        event: `${s.hostname || s.asset_id} unreachable`,
        type: 'Server',
        device: s.hostname || s.asset_id,
        severity: 'Critical',
      })),
    ...db.systems
      .filter((s) => s.status === 'live' && Number(s.disk_usage_percent) > 85)
      .map((s) => ({
        time: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
        event: `Disk usage above 90%`,
        type: 'Server',
        device: s.hostname || s.asset_id,
        severity: 'Warning',
      })),
    ...(db.notifications || []).slice(0, 6).map((n) => ({
      time: new Date(n.created_at).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
      event: n.message?.slice(0, 60) || n.title,
      type: n.category || 'System',
      device: n.title?.split('—')[0]?.trim() || n.category,
      severity: n.severity === 'critical' ? 'Critical' : n.severity === 'warning' ? 'Warning' : 'Info',
    })),
    {
      time: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
      event: 'Core switch temperature stable',
      type: 'Switch',
      device: 'CORE SWITCH',
      severity: 'Info',
    },
  ].slice(0, 12);

  const slaViolations = [
    { ticket: 'INC-10291', issue: 'Printer not working — Floor 2', slaDue: '-2h 15m', priority: 'High' },
    { ticket: 'INC-10288', issue: 'VPN disconnecting frequently', slaDue: '-45m', priority: 'High' },
    { ticket: 'INC-10275', issue: 'Software install request', slaDue: '-1h 30m', priority: 'Medium' },
  ];

  const livePoint = charts.bandwidth[charts.bandwidth.length - 1] || { inbound: 0, outbound: 0 };
  const inboundNow = Math.round(livePoint.inbound + (Math.random() - 0.5) * 20);
  const outboundNow = Math.round(livePoint.outbound + (Math.random() - 0.5) * 15);

  const critical = db.systems.filter((s) => s.status !== 'live').length + criticalEvents.filter((e) => e.severity === 'Critical').length;
  const warning = db.systems.filter((s) => s.status === 'live' && Number(s.disk_usage_percent) > 85).length + 2;
  const live = db.systems.filter((s) => s.status === 'live').length + db.data_center_hardware.length;
  const dead = db.systems.filter((s) => s.status !== 'live').length;

  return {
    summary: {
      ...summary,
      pendingCalls: 12,
      completedCalls: 28,
      escalatedCalls: 4,
      serverRoomTemp: 24.7 + (Math.random() - 0.5) * 0.4,
      serverRoomHumidity: 45 + Math.round((Math.random() - 0.5) * 4),
      inboundMbps: inboundNow,
      outboundMbps: outboundNow,
    },
    charts,
    topology,
    topBandwidth,
    amcStatus,
    warrantyWorkstations,
    warrantyServers,
    criticalEvents,
    networkEvents,
    slaViolations,
    healthBar: {
      critical,
      warning,
      live,
      dead,
      sla: slaViolations.length,
      healthy: summary.networkHealth === 'Healthy',
    },
    updatedAt: new Date().toISOString(),
  };
}

export function fileGetApprovals(status) {
  const db = load();
  let list = db.approvals || [];
  if (status) list = list.filter((a) => a.status === status);
  return list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export function fileReviewApproval(id, status, reviewerId, reviewerName) {
  const db = load();
  const a = db.approvals.find((x) => x.approval_id === Number(id));
  if (!a) return null;
  a.status = status;
  a.reviewed_by = reviewerId;
  a.reviewed_by_name = reviewerName;
  a.reviewed_at = new Date().toISOString();
  if (status === 'approved' && a.entity_type === 'system' && a.entity_id) {
    const sys = db.systems.find((s) => s.work_station_id === a.entity_id);
    if (sys && a.type === 'asset_change') sys.status = 'live';
  }
  save(db);
  return a;
}

export function fileCreateApproval(body) {
  const db = load();
  if (!db.approvals) db.approvals = [];
  const item = {
    approval_id: db.nextApprovalId++,
    type: body.type || 'general',
    title: body.title || 'Approval request',
    description: body.description || '',
    requested_by: body.requested_by,
    requested_by_name: body.requested_by_name || body.requested_by,
    entity_type: body.entity_type || null,
    entity_id: body.entity_id || null,
    status: 'pending',
    created_at: new Date().toISOString(),
  };
  db.approvals.push(item);

  if (!db.notifications) db.notifications = [];
  const pushNotif = (payload) => {
    db.notifications.push({
      notification_id: db.nextNotificationId++,
      user_id: payload.user_id ?? null,
      title: payload.title,
      message: payload.message,
      severity: payload.severity || 'info',
      category: payload.category || 'system',
      audience: payload.audience || 'all',
      action_url: payload.action_url || null,
      is_read: 0,
      created_at: new Date().toISOString(),
    });
  };

  pushNotif({
    title: 'New approval request',
    message: `${item.title} — submitted by ${item.requested_by_name || item.requested_by}. Review in Approvals.`,
    severity: 'warning',
    category: 'approvals',
    audience: 'engineer',
    action_url: '/approvals',
  });

  const requesterId = findUserIdByLoginId(db.users, item.requested_by);
  if (requesterId) {
    pushNotif({
      user_id: requesterId,
      title: 'Request received',
      message: `Your request "${item.title}" is pending review. Track it under My Requests.`,
      severity: 'success',
      category: 'service',
      audience: 'user',
      action_url: '/approvals',
    });
  }

  save(db);
  return item;
}

export function fileUpsertSystem(id, body, isCreate) {
  const db = load();
  if (isCreate) {
    const row = { work_station_id: db.nextSystemId++, status: 'live', ...body };
    db.systems.push(row);
    save(db);
    return row;
  }
  const idx = db.systems.findIndex((s) => s.work_station_id === Number(id));
  if (idx < 0) return null;
  db.systems[idx] = { ...db.systems[idx], ...body, work_station_id: Number(id) };
  save(db);
  return db.systems[idx];
}

export function fileDeleteSystem(id) {
  const db = load();
  const before = db.systems.length;
  db.systems = db.systems.filter((s) => s.work_station_id !== Number(id));
  if (db.systems.length === before) return false;
  save(db);
  return true;
}

export function fileUpsertDatacenter(id, body, isCreate) {
  const db = load();
  if (isCreate) {
    const row = { hardware_id: db.nextHardwareId++, ...body };
    db.data_center_hardware.push(row);
    save(db);
    return row;
  }
  const idx = db.data_center_hardware.findIndex((h) => h.hardware_id === Number(id));
  if (idx < 0) return null;
  db.data_center_hardware[idx] = { ...db.data_center_hardware[idx], ...body, hardware_id: Number(id) };
  save(db);
  return db.data_center_hardware[idx];
}

export function fileDeleteDatacenter(id) {
  const db = load();
  const before = db.data_center_hardware.length;
  db.data_center_hardware = db.data_center_hardware.filter((h) => h.hardware_id !== Number(id));
  if (db.data_center_hardware.length === before) return false;
  save(db);
  return true;
}

export function fileGetKnowledgeArticles() {
  const db = load();
  return [...(db.knowledge_articles || [])].sort(
    (a, b) => new Date(b.updated_at || 0) - new Date(a.updated_at || 0)
  );
}

export function fileUpsertKnowledgeArticle(id, body, isCreate) {
  const db = load();
  if (!db.knowledge_articles) db.knowledge_articles = [];
  if (!db.nextArticleId) db.nextArticleId = 1;
  const now = new Date().toISOString();
  const row = {
    title: body.title,
    category: body.category || 'General',
    summary: body.summary || '',
    content: body.content || '',
    tags: body.tags || '',
    author: body.author || '',
    status: body.status || 'published',
    updated_at: now,
  };
  if (isCreate) {
    const created = { article_id: db.nextArticleId++, ...row, created_at: now };
    db.knowledge_articles.push(created);
    save(db);
    return created;
  }
  const idx = db.knowledge_articles.findIndex((a) => a.article_id === Number(id));
  if (idx < 0) return null;
  db.knowledge_articles[idx] = {
    ...db.knowledge_articles[idx],
    ...row,
    article_id: Number(id),
    created_at: db.knowledge_articles[idx].created_at || now,
  };
  save(db);
  return db.knowledge_articles[idx];
}

export function fileDeleteKnowledgeArticle(id) {
  const db = load();
  const before = (db.knowledge_articles || []).length;
  db.knowledge_articles = (db.knowledge_articles || []).filter((a) => a.article_id !== Number(id));
  if (db.knowledge_articles.length === before) return false;
  save(db);
  return true;
}

export function fileGetUsers() {
  return load().users;
}

export function fileUpdateProfile(userId, fields) {
  const db = load();
  const user = db.users.find((u) => u.user_id === Number(userId));
  if (!user) return null;
  if (fields.display_name != null) user.display_name = String(fields.display_name).trim();
  if (fields.email != null) user.email = String(fields.email).trim();
  if (fields.department != null) user.department = String(fields.department).trim();
  if (fields.phone != null) user.phone = String(fields.phone).trim();
  save(db);
  return { ...user };
}
