import pool, { testConnection } from './db.js';
import { resolveRole, isAdminLoginId } from './authConfig.js';
import * as fileStore from './store/fileStore.js';
import { notificationMatchesRole, sortNotifications } from './notificationHelpers.js';

let storageMode = 'mysql'; // 'mysql' | 'file'

function isPortalUser(auth) {
  const role = auth?.role;
  return role !== 'admin' && role !== 'service_engineer';
}

export function getStorageMode() {
  return storageMode;
}

export async function initStorage() {
  if (process.env.USE_FILE_DB === 'true') {
    storageMode = 'file';
    console.log('Storage: local file (USE_FILE_DB=true) — login works without MySQL');
    return;
  }

  try {
    await testConnection();
    storageMode = 'mysql';
    console.log(
      `Storage: MySQL (${process.env.DB_USER || 'root'}@${process.env.DB_HOST || '127.0.0.1'}/${process.env.DB_NAME || 'asset_management'})`
    );
  } catch {
    storageMode = 'file';
    console.log('');
    console.log('Storage: local file (demo mode) — MySQL not connected');
    console.log('  Login works with ANY id and password.');
    console.log('  Admin: id admin · password root2026 · Service engineer id: 8001');
    console.log('  To use MySQL later: set DB_PASS in server/.env and restart.');
    console.log('');
  }
}

export async function loginUser(loginId, password) {
  const role = resolveRole(loginId);

  if (storageMode === 'file') {
    const user = fileStore.fileLogin(loginId, password, role);
    return {
      user_id: user.user_id,
      login_id: user.login_id,
      display_name: user.display_name,
      role: user.role,
    };
  }

  const [rows] = await pool.query('SELECT * FROM users WHERE login_id = ? LIMIT 1', [loginId]);
  let user = rows[0];

  const displayName =
    role === 'admin'
      ? 'Administrator'
      : role === 'service_engineer'
        ? 'Super Admin'
        : `User ${loginId}`;

  if (!user) {
    await pool.query(
      'INSERT INTO users (login_id, display_name, password, role) VALUES (?, ?, ?, ?)',
      [loginId, displayName, password, role]
    );
    const [inserted] = await pool.query('SELECT * FROM users WHERE login_id = ? LIMIT 1', [loginId]);
    user = inserted[0];
  } else if (user.role !== role) {
    await pool.query('UPDATE users SET role = ?, display_name = ? WHERE user_id = ?', [
      role,
      displayName,
      user.user_id,
    ]);
    user.role = role;
    user.display_name = displayName;
  }

  return {
    user_id: user.user_id,
    login_id: user.login_id,
    display_name: user.display_name,
    role,
  };
}

export async function getSystems() {
  if (storageMode === 'file') return fileStore.fileGetSystems();
  const [rows] = await pool.query(
    `SELECT s.*, u.display_name AS assigned_user_name, u.login_id AS employee_id
     FROM systems s LEFT JOIN users u ON s.current_user_id = u.user_id
     ORDER BY s.work_station_id DESC`
  );
  return rows;
}

/** Assets visible to the signed-in employee (user portal only sees own assignments). */
export async function getSystemsForAuth(auth) {
  if (storageMode === 'file') return fileStore.fileSystemsForAuth(auth);
  const rows = await getSystems();
  if (!auth || !isPortalUser(auth)) return rows;
  const uid = Number(auth.sub);
  return rows.filter((s) => Number(s.current_user_id) === uid);
}

function buildWorkstationSoftwareRows(systems) {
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
    const base = {
      type: 'Software',
      host,
      asset_id: system.asset_id || `SYS-${system.work_station_id}`,
    };

    const osRow = {
      ...base,
      software_name: system.os_name ? `${system.os_name}${system.os_version ? ` ${system.os_version}` : ''}` : 'Operating system',
      version: system.os_version || '—',
      license_type: system.asset_id ? `Asset ${system.asset_id}` : 'Workstation',
      expiry_date: system.amc_expiry_date || system.warranty_expiry_date || null,
      status: system.status || 'Live',
      raw: system,
      category: 'Operating system',
    };

    const packageRows = extraSoftware.map((pkg, index) => ({
      ...base,
      software_name: pkg.name,
      version: pkg.version,
      license_type: pkg.license_type,
      expiry_date: pkg.expiry_date,
      status: pkg.status,
      category: pkg.category,
      raw: system,
      id: `pkg-${system.work_station_id}-${index}`,
    }));

    return [osRow, ...packageRows];
  });
}

export async function getMyWorkstationHardware(auth) {
  if (storageMode === 'file') {
    const systems = fileStore.fileSystemsForAuth(auth);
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

  const isPortal = isPortalUser(auth);
  if (!auth || !isPortal) {
    const [rows] = await pool.query(
      `SELECT h.*, u.login_id AS employee_id, u.display_name AS assigned_user_name
       FROM hardware_assets h
       LEFT JOIN users u ON h.assigned_user_id = u.user_id
       ORDER BY h.hardware_id DESC`
    );
    return rows;
  }

  const [rows] = await pool.query(
    `SELECT h.*, u.login_id AS employee_id, u.display_name AS assigned_user_name
     FROM hardware_assets h
     LEFT JOIN users u ON h.assigned_user_id = u.user_id
     WHERE h.assigned_user_id = ?
     ORDER BY h.hardware_id DESC`,
    [Number(auth.sub)]
  );
  return rows;
}

export async function getMyWorkstationSoftware(auth) {
  if (storageMode === 'file') {
    const systems = fileStore.fileSystemsForAuth(auth);
    return buildWorkstationSoftwareRows(systems);
  }

  const isPortal = isPortalUser(auth);
  if (!auth || !isPortal) {
    const [rows] = await pool.query(
      `SELECT s.*, u.login_id AS employee_id, u.display_name AS assigned_user_name
       FROM software_assets s
       LEFT JOIN users u ON s.assigned_user_id = u.user_id
       ORDER BY s.software_id DESC`
    );
    return rows;
  }

  const [rows] = await pool.query(
    `SELECT s.*, u.login_id AS employee_id, u.display_name AS assigned_user_name
     FROM software_assets s
     LEFT JOIN users u ON s.assigned_user_id = u.user_id
     WHERE s.assigned_user_id = ?
     ORDER BY s.software_id DESC`,
    [Number(auth.sub)]
  );
  return rows;
}

export async function updateMyWorkstationHardware(id, body, auth) {
  if (storageMode === 'file') {
    throw new Error('Hardware updates are not supported in file storage mode');
  }

  const [rows] = await pool.query('SELECT assigned_user_id FROM hardware_assets WHERE hardware_id = ?', [id]);
  if (!rows.length) return null;
  if (isPortalUser(auth) && Number(rows[0].assigned_user_id) !== Number(auth.sub)) {
    return null;
  }

  const allowed = [
    'asset_name',
    'hardware_type',
    'hardware_serial_number',
    'assigned_date',
    'status',
    'location',
    'notes',
  ];
  const cols = Object.keys(body).filter((key) => allowed.includes(key) && body[key] !== undefined);
  if (!cols.length) return null;

  await pool.query(
    `UPDATE hardware_assets SET ${cols.map((c) => `${c}=?`).join(', ')} WHERE hardware_id=?`,
    [...cols.map((c) => body[c]), id]
  );

  const [updated] = await pool.query(
    `SELECT h.*, u.login_id AS employee_id, u.display_name AS assigned_user_name
     FROM hardware_assets h
     LEFT JOIN users u ON h.assigned_user_id = u.user_id
     WHERE h.hardware_id = ?`,
    [id]
  );
  return updated[0] || null;
}

export async function updateMyWorkstationSoftware(id, body, auth) {
  if (storageMode === 'file') {
    throw new Error('Software updates are not supported in file storage mode');
  }

  const [rows] = await pool.query('SELECT assigned_user_id FROM software_assets WHERE software_id = ?', [id]);
  if (!rows.length) return null;
  if (isPortalUser(auth) && Number(rows[0].assigned_user_id) !== Number(auth.sub)) {
    return null;
  }

  const allowed = [
    'software_name',
    'version',
    'license_type',
    'expiry_date',
    'status',
    'category',
    'assigned_date',
    'location',
    'notes',
  ];
  const cols = Object.keys(body).filter((key) => allowed.includes(key) && body[key] !== undefined);
  if (!cols.length) return null;

  await pool.query(
    `UPDATE software_assets SET ${cols.map((c) => `${c}=?`).join(', ')} WHERE software_id=?`,
    [...cols.map((c) => body[c]), id]
  );

  const [updated] = await pool.query(
    `SELECT s.*, u.login_id AS employee_id, u.display_name AS assigned_user_name
     FROM software_assets s
     LEFT JOIN users u ON s.assigned_user_id = u.user_id
     WHERE s.software_id = ?`,
    [id]
  );
  return updated[0] || null;
}

export async function getDatacenterForAuth(auth) {
  if (isPortalUser(auth)) return [];
  return getDatacenter();
}

export async function getDatacenter() {
  if (storageMode === 'file') return fileStore.fileGetDatacenter();
  const [rows] = await pool.query('SELECT * FROM data_center_hardware ORDER BY hardware_id DESC');
  return rows;
}

/** SAM software catalog with versions and section support contacts */
export async function getSoftwareInventory() {
  if (storageMode === 'file') return [];
  try {
    const [masters] = await pool.query(
      `SELECT m.software_id, m.software_name, m.software_category, m.description,
              m.criticality, m.software_status, m.central_procurement_reference, m.remarks,
              v.vendor_id, v.vendor_name, v.contact_person, v.email AS vendor_email,
              v.phone AS vendor_phone, v.website AS vendor_website
       FROM software_master m
       INNER JOIN software_vendors v ON m.vendor_id = v.vendor_id
       ORDER BY m.software_name ASC`
    );
    if (!masters.length) return [];

    const [versions] = await pool.query(
      `SELECT software_id, version_id, version_number, release_date, support_end_date,
              patch_level, version_status, remarks
       FROM software_versions ORDER BY version_number ASC`
    );
    const [contacts] = await pool.query(
      `SELECT sc.software_id, sc.support_person_name, sc.designation, sc.email, sc.phone,
              sc.escalation_contact, sc.support_type, sc.support_availability, sc.remarks,
              cs.section_name
       FROM software_support_contacts sc
       INNER JOIN company_sections cs ON sc.section_id = cs.section_id
       ORDER BY cs.section_name ASC`
    );

    const versionsBySoftware = {};
    for (const v of versions) {
      if (!versionsBySoftware[v.software_id]) versionsBySoftware[v.software_id] = [];
      versionsBySoftware[v.software_id].push(v);
    }
    const contactsBySoftware = {};
    for (const c of contacts) {
      if (!contactsBySoftware[c.software_id]) contactsBySoftware[c.software_id] = [];
      contactsBySoftware[c.software_id].push(c);
    }

    return masters.map((m) => ({
      ...m,
      versions: versionsBySoftware[m.software_id] || [],
      supportContacts: contactsBySoftware[m.software_id] || [],
    }));
  } catch (err) {
    const msg = err?.message || '';
    if (msg.includes("doesn't exist") || msg.includes('Unknown table')) return [];
    throw err;
  }
}

async function resolveSoftwareVendorId(vendorName) {
  if (!vendorName?.trim()) {
    const [fallback] = await pool.query('SELECT vendor_id FROM software_vendors ORDER BY vendor_id ASC LIMIT 1');
    return fallback[0]?.vendor_id || 1;
  }
  const [existing] = await pool.query(
    'SELECT vendor_id FROM software_vendors WHERE vendor_name = ? LIMIT 1',
    [vendorName.trim()]
  );
  if (existing[0]) return existing[0].vendor_id;
  const [inserted] = await pool.query('INSERT INTO software_vendors (vendor_name) VALUES (?)', [
    vendorName.trim(),
  ]);
  return inserted.insertId;
}

export async function upsertSoftware(id, body, isCreate) {
  if (storageMode === 'file') {
    throw new Error('Software catalog requires MySQL database mode');
  }
  const vendorId = body.vendor_id || (await resolveSoftwareVendorId(body.vendor_name));
  const row = {
    software_name: body.software_name,
    vendor_id: vendorId,
    software_category: body.software_category || 'General',
    software_status: body.software_status || 'Active',
    criticality: body.criticality || 'Medium',
    description: body.description || '',
    central_procurement_reference: body.central_procurement_reference || '',
    remarks: body.remarks || '',
  };
  if (isCreate) {
    const cols = Object.keys(row);
    const [r] = await pool.query(
      `INSERT INTO software_master (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`,
      cols.map((c) => row[c])
    );
    return { software_id: r.insertId };
  }
  await pool.query(
    `UPDATE software_master SET software_name=?, vendor_id=?, software_category=?, software_status=?,
     criticality=?, description=?, central_procurement_reference=?, remarks=? WHERE software_id=?`,
    [
      row.software_name,
      row.vendor_id,
      row.software_category,
      row.software_status,
      row.criticality,
      row.description,
      row.central_procurement_reference,
      row.remarks,
      id,
    ]
  );
  return { software_id: Number(id) };
}

export async function deleteSoftware(id) {
  if (storageMode === 'file') {
    throw new Error('Software catalog requires MySQL database mode');
  }
  await pool.query('DELETE FROM software_master WHERE software_id = ?', [id]);
  return true;
}

export async function getDashboardSummary(auth = null) {
  if (storageMode === 'file') return fileStore.fileDashboardSummary(auth);
  const userFilter = isPortalUser(auth) ? ' WHERE current_user_id = ?' : '';
  const userParams = isPortalUser(auth) ? [Number(auth.sub)] : [];
  const [[{ systemsTotal }]] = await pool.query(
    `SELECT COUNT(*) AS systemsTotal FROM systems${userFilter}`,
    userParams
  );
  const [[{ systemsLive }]] = await pool.query(
    `SELECT COUNT(*) AS systemsLive FROM systems WHERE status = 'live'${isPortalUser(auth) ? ' AND current_user_id = ?' : ''}`,
    userParams
  );
  const [[{ systemsInactive }]] = await pool.query(
    `SELECT COUNT(*) AS systemsInactive FROM systems WHERE status != 'live'${isPortalUser(auth) ? ' AND current_user_id = ?' : ''}`,
    userParams
  );
  const datacenterTotal = isPortalUser(auth)
    ? 0
    : (await pool.query('SELECT COUNT(*) AS datacenterTotal FROM data_center_hardware'))[0][0]
        .datacenterTotal;
  const [[{ unreadNotifications }]] = await pool.query(
    'SELECT COUNT(*) AS unreadNotifications FROM notifications WHERE is_read = 0'
  );
  const [[{ avgCpuUsage }]] = await pool.query(
    `SELECT ROUND(AVG(cpu_usage_percent), 1) AS avgCpuUsage FROM systems WHERE status = "live"${isPortalUser(auth) ? ' AND current_user_id = ?' : ''}`,
    userParams
  );
  const [[{ avgTemperature }]] = await pool.query(
    `SELECT ROUND(AVG(temperature), 1) AS avgTemperature FROM systems WHERE status = "live" AND temperature > 0${isPortalUser(auth) ? ' AND current_user_id = ?' : ''}`,
    userParams
  );
  return {
    systemsTotal,
    systemsLive,
    systemsInactive,
    datacenterTotal,
    totalAssets: systemsTotal + datacenterTotal,
    unreadNotifications,
    avgCpuUsage: Number(avgCpuUsage) || 0,
    avgTemperature: Number(avgTemperature) || 0,
    networkHealth: systemsInactive > 0 ? 'Warning' : 'Healthy',
  };
}

export async function getDashboardCharts(auth = null) {
  if (storageMode === 'file') return fileStore.fileDashboardCharts(auth);
  const userFilter = isPortalUser(auth) ? ' WHERE current_user_id = ?' : '';
  const userParams = isPortalUser(auth) ? [Number(auth.sub)] : [];
  const [statusDistribution] = await pool.query(
    `SELECT status AS name, COUNT(*) AS value FROM systems${userFilter} GROUP BY status`,
    userParams
  );
  const [resourceUsage] = await pool.query(
    `SELECT hostname AS name, cpu_usage_percent AS cpu, ram_usage_percent AS ram, disk_usage_percent AS disk
     FROM systems WHERE status = 'live'${isPortalUser(auth) ? ' AND current_user_id = ?' : ''} ORDER BY cpu_usage_percent DESC LIMIT 8`,
    userParams
  );
  const hardwareTypes = isPortalUser(auth)
    ? []
    : (
        await pool.query(
          'SELECT hardware_type AS name, COUNT(*) AS value FROM data_center_hardware GROUP BY hardware_type'
        )
      )[0];
  const bandwidth = [];
  for (let i = 23; i >= 0; i--) {
    const d = new Date(Date.now() - i * 3600000);
    bandwidth.push({
      time: d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
      inbound: Math.round(40 + Math.random() * 80 + Math.sin(i / 3) * 20),
      outbound: Math.round(25 + Math.random() * 60 + Math.cos(i / 4) * 15),
    });
  }
  return { statusDistribution, resourceUsage, hardwareTypes, bandwidth };
}

export async function getNotifications(userId, role = 'user') {
  if (storageMode === 'file') return fileStore.fileGetNotifications(userId, role);
  const [rows] = await pool.query(
    `SELECT * FROM notifications WHERE user_id IS NULL OR user_id = ?
     ORDER BY created_at DESC LIMIT 80`,
    [userId]
  );
  return sortNotifications(rows.filter((n) => notificationMatchesRole(n, userId, role)));
}

export async function markNotificationRead(id) {
  if (storageMode === 'file') {
    fileStore.fileMarkNotificationRead(id);
    return;
  }
  await pool.query('UPDATE notifications SET is_read = 1 WHERE notification_id = ?', [id]);
}

export async function markAllNotificationsRead(userId, role = 'user') {
  if (storageMode === 'file') return fileStore.fileMarkAllNotificationsRead(userId, role);
  const [rows] = await getNotifications(userId, role);
  const unreadIds = rows.filter((n) => !n.is_read).map((n) => n.notification_id);
  if (!unreadIds.length) return { marked: 0 };
  await pool.query(
    `UPDATE notifications SET is_read = 1 WHERE notification_id IN (${unreadIds.map(() => '?').join(',')})`,
    unreadIds
  );
  return { marked: unreadIds.length };
}

export async function getApprovals(status) {
  if (storageMode === 'file') return fileStore.fileGetApprovals(status);
  let sql = 'SELECT * FROM approvals';
  const params = [];
  if (status) {
    sql += ' WHERE status = ?';
    params.push(status);
  }
  sql += ' ORDER BY created_at DESC';
  try {
    const [rows] = await pool.query(sql, params);
    return rows;
  } catch {
    return fileStore.fileGetApprovals(status);
  }
}

export async function reviewApproval(id, status, reviewer) {
  if (storageMode === 'file') {
    return fileStore.fileReviewApproval(id, status, reviewer.sub, reviewer.displayName || reviewer.loginId);
  }
  await pool.query(
    'UPDATE approvals SET status = ?, reviewed_by = ?, reviewed_at = NOW() WHERE approval_id = ?',
    [status, reviewer.sub, id]
  );
  return { approval_id: Number(id), status };
}

export async function createApprovalRequest(body) {
  if (storageMode === 'file') return fileStore.fileCreateApproval(body);
  const [r] = await pool.query(
    `INSERT INTO approvals (type, title, description, requested_by, requested_by_name, entity_type, entity_id, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')`,
    [
      body.type,
      body.title,
      body.description,
      body.requested_by,
      body.requested_by_name,
      body.entity_type,
      body.entity_id,
    ]
  );
  return { approval_id: r.insertId, status: 'pending' };
}

export async function upsertSystem(id, body, isCreate) {
  if (storageMode === 'file') return fileStore.fileUpsertSystem(id, body, isCreate);
  if (isCreate) {
    const cols = Object.keys(body).filter((k) => body[k] !== undefined && body[k] !== '');
    const [r] = await pool.query(
      `INSERT INTO systems (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`,
      cols.map((c) => body[c])
    );
    return { work_station_id: r.insertId };
  }
  const cols = Object.keys(body);
  if (!cols.length) return null;
  await pool.query(
    `UPDATE systems SET ${cols.map((c) => `${c}=?`).join(',')} WHERE work_station_id=?`,
    [...cols.map((c) => body[c]), id]
  );
  return { work_station_id: Number(id) };
}

export async function deleteSystem(id) {
  if (storageMode === 'file') return fileStore.fileDeleteSystem(id);
  await pool.query('DELETE FROM systems WHERE work_station_id = ?', [id]);
  return true;
}

export async function upsertDatacenter(id, body, isCreate) {
  if (storageMode === 'file') return fileStore.fileUpsertDatacenter(id, body, isCreate);
  if (isCreate) {
    const cols = Object.keys(body).filter((k) => body[k] !== undefined && body[k] !== '');
    const [r] = await pool.query(
      `INSERT INTO data_center_hardware (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`,
      cols.map((c) => body[c])
    );
    return { hardware_id: r.insertId };
  }
  const cols = Object.keys(body);
  if (!cols.length) return null;
  await pool.query(
    `UPDATE data_center_hardware SET ${cols.map((c) => `${c}=?`).join(',')} WHERE hardware_id=?`,
    [...cols.map((c) => body[c]), id]
  );
  return { hardware_id: Number(id) };
}

export async function deleteDatacenter(id) {
  if (storageMode === 'file') return fileStore.fileDeleteDatacenter(id);
  await pool.query('DELETE FROM data_center_hardware WHERE hardware_id = ?', [id]);
  return true;
}

export async function getKnowledgeArticles() {
  if (storageMode === 'file') return fileStore.fileGetKnowledgeArticles();
  try {
    const [rows] = await pool.query(
      'SELECT * FROM knowledge_articles ORDER BY updated_at DESC, article_id DESC'
    );
    return rows;
  } catch (err) {
    const msg = err?.message || '';
    if (msg.includes("doesn't exist") || msg.includes('Unknown table')) {
      return fileStore.fileGetKnowledgeArticles();
    }
    throw err;
  }
}

export async function upsertKnowledgeArticle(id, body, isCreate) {
  if (storageMode === 'file') return fileStore.fileUpsertKnowledgeArticle(id, body, isCreate);
  const payload = {
    title: body.title,
    category: body.category || 'General',
    summary: body.summary ?? null,
    content: body.content,
    tags: body.tags ?? null,
    author: body.author ?? null,
    status: body.status || 'published',
  };
  if (isCreate) {
    const cols = Object.keys(payload);
    const [r] = await pool.query(
      `INSERT INTO knowledge_articles (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`,
      cols.map((c) => payload[c])
    );
    const [rows] = await pool.query('SELECT * FROM knowledge_articles WHERE article_id = ?', [r.insertId]);
    return rows[0];
  }
  await pool.query(
    `UPDATE knowledge_articles SET title=?, category=?, summary=?, content=?, tags=?, author=?, status=? WHERE article_id=?`,
    [
      payload.title,
      payload.category,
      payload.summary,
      payload.content,
      payload.tags,
      payload.author,
      payload.status,
      id,
    ]
  );
  const [rows] = await pool.query('SELECT * FROM knowledge_articles WHERE article_id = ?', [id]);
  return rows[0] || null;
}

export async function deleteKnowledgeArticle(id) {
  if (storageMode === 'file') return fileStore.fileDeleteKnowledgeArticle(id);
  await pool.query('DELETE FROM knowledge_articles WHERE article_id = ?', [id]);
  return true;
}

export async function getUsers() {
  if (storageMode === 'file') return fileStore.fileGetUsers();
  const [rows] = await pool.query('SELECT user_id, login_id, display_name, role FROM users');
  return rows;
}

export async function getOperationsDashboard() {
  if (storageMode === 'file') return fileStore.fileGetOperationsDashboard();
  const fileResult = fileStore.fileGetOperationsDashboard();
  const summary = await getDashboardSummary();
  const charts = await getDashboardCharts();
  return {
    ...fileResult,
    summary: { ...fileResult.summary, ...summary },
    charts,
  };
}

/** System health strip — available to all authenticated roles */
export async function getSystemHealthBar() {
  const ops = await getOperationsDashboard();
  return { healthBar: ops.healthBar || {} };
}

export async function updateUserProfile(userId, fields) {
  if (storageMode === 'file') {
    return fileStore.fileUpdateProfile(userId, fields);
  }
  const sets = [];
  const vals = [];
  if (fields.display_name != null) {
    sets.push('display_name = ?');
    vals.push(String(fields.display_name).trim());
  }
  if (!sets.length) {
    const [rows] = await pool.query('SELECT * FROM users WHERE user_id = ? LIMIT 1', [userId]);
    return rows[0] || null;
  }
  vals.push(userId);
  await pool.query(`UPDATE users SET ${sets.join(', ')} WHERE user_id = ?`, vals);
  const [rows] = await pool.query('SELECT * FROM users WHERE user_id = ? LIMIT 1', [userId]);
  return rows[0] || null;
}
