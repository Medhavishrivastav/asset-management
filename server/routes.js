import { Router } from 'express';
import { formatDbError } from './db.js';
import {
  createToken,
  authMiddleware,
  adminMiddleware,
  engineerOrAdminMiddleware,
  userResponse,
  isPortalUser,
} from './auth.js';
import { normalizeLoginId, isValidLoginId, validateLoginCredentials } from './authConfig.js';
import {
  loginUser,
  getSystems,
  getSystemsForAuth,
  getDatacenter,
  getDatacenterForAuth,
  getSoftwareInventory,
  getDashboardSummary,
  getDashboardCharts,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  getStorageMode,
  getApprovals,
  reviewApproval,
  createApprovalRequest,
  upsertSystem,
  deleteSystem,
  upsertDatacenter,
  deleteDatacenter,
  upsertSoftware,
  deleteSoftware,
  getKnowledgeArticles,
  upsertKnowledgeArticle,
  deleteKnowledgeArticle,
  getUsers,
  getOperationsDashboard,
  getSystemHealthBar,
  getMyWorkstationHardware,
  getMyWorkstationSoftware,
  updateMyWorkstationHardware,
  updateMyWorkstationSoftware,
  updateUserProfile,
} from './dataService.js';

const router = Router();

router.post('/auth/login', async (req, res) => {
  try {
    const loginId = normalizeLoginId(req.body.loginId || req.body.id);
    const password = String(req.body.password ?? '');

    if (!isValidLoginId(loginId)) {
      return res.status(400).json({ error: 'Enter your ID' });
    }

    const credCheck = validateLoginCredentials(loginId, password);
    if (!credCheck.ok) {
      return res.status(401).json({ error: credCheck.error });
    }

    const user = await loginUser(loginId, password);
    const token = createToken({
      sub: user.user_id,
      loginId: user.login_id,
      displayName: user.display_name,
      role: user.role,
      exp: Math.floor(Date.now() / 1000) + 86400 * 7,
    });

    res.json({
      token,
      user: userResponse({
        sub: user.user_id,
        loginId: user.login_id,
        displayName: user.display_name,
        role: user.role,
      }),
      storageMode: getStorageMode(),
    });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.post('/auth/logout', authMiddleware, (_req, res) => {
  res.json({ success: true, message: 'Logged out' });
});

router.get('/auth/me', authMiddleware, (req, res) => {
  res.json({ user: userResponse(req.auth), storageMode: getStorageMode() });
});

router.get('/systems', authMiddleware, async (req, res) => {
  try {
    const rows = await getSystemsForAuth(req.auth);
    res.json({ data: rows, total: rows.length });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.get('/my-workstation/systems', authMiddleware, async (req, res) => {
  try {
    const rows = await getSystemsForAuth(req.auth);
    res.json({ data: rows, total: rows.length });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.get('/my-workstation/hardware', authMiddleware, async (req, res) => {
  try {
    const rows = await getMyWorkstationHardware(req.auth);
    res.json({ data: rows, total: rows.length });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.get('/my-workstation/software', authMiddleware, async (req, res) => {
  try {
    const rows = await getMyWorkstationSoftware(req.auth);
    res.json({ data: rows, total: rows.length });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.put('/my-workstation/systems/:id', authMiddleware, async (req, res) => {
  try {
    const rows = await getSystemsForAuth(req.auth);
    const system = rows.find((item) => String(item.work_station_id) === String(req.params.id));
    if (!system) {
      return res.status(404).json({ error: 'System not found or not assigned to you' });
    }
    const data = await upsertSystem(req.params.id, req.body, false);
    if (!data) return res.status(404).json({ error: 'Unable to update system' });
    res.json({ data, success: true });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.put('/my-workstation/hardware/:id', authMiddleware, async (req, res) => {
  try {
    const data = await updateMyWorkstationHardware(req.params.id, req.body, req.auth);
    if (!data) return res.status(404).json({ error: 'Hardware asset not found or not assigned to you' });
    res.json({ data, success: true });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.put('/my-workstation/software/:id', authMiddleware, async (req, res) => {
  try {
    const data = await updateMyWorkstationSoftware(req.params.id, req.body, req.auth);
    if (!data) return res.status(404).json({ error: 'Software asset not found or not assigned to you' });
    res.json({ data, success: true });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.patch('/auth/profile', authMiddleware, async (req, res) => {
  try {
    const updated = await updateUserProfile(req.auth.sub, req.body);
    if (!updated) return res.status(404).json({ error: 'User not found' });
    const role = updated.role || req.auth.role;
    res.json({
      user: userResponse({
        sub: updated.user_id,
        loginId: updated.login_id,
        displayName: updated.display_name,
        email: updated.email,
        department: updated.department,
        phone: updated.phone,
        role,
      }),
    });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.post('/systems', authMiddleware, engineerOrAdminMiddleware, async (req, res) => {
  try {
    const data = await upsertSystem(null, req.body, true);
    res.status(201).json({ data });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.put('/systems/:id', authMiddleware, engineerOrAdminMiddleware, async (req, res) => {
  try {
    const data = await upsertSystem(req.params.id, req.body, false);
    if (!data) return res.status(404).json({ error: 'Not found' });
    res.json({ data, success: true });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.delete('/systems/:id', authMiddleware, engineerOrAdminMiddleware, async (req, res) => {
  try {
    await deleteSystem(req.params.id);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.get('/datacenter-hardware', authMiddleware, async (req, res) => {
  try {
    const rows = await getDatacenterForAuth(req.auth);
    res.json({ data: rows, total: rows.length });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.get('/software/inventory', authMiddleware, async (req, res) => {
  try {
    if (isPortalUser(req.auth)) {
      return res.json({ data: [], total: 0 });
    }
    const rows = await getSoftwareInventory();
    res.json({ data: rows, total: rows.length });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.post('/software', authMiddleware, async (req, res) => {
  try {
    if (!req.body.software_name?.trim()) {
      return res.status(400).json({ error: 'Software name is required' });
    }
    const data = await upsertSoftware(null, req.body, true);
    res.status(201).json({ data });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.put('/software/:id', authMiddleware, async (req, res) => {
  try {
    const data = await upsertSoftware(req.params.id, req.body, false);
    if (!data) return res.status(404).json({ error: 'Not found' });
    res.json({ data, success: true });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.delete('/software/:id', authMiddleware, async (req, res) => {
  try {
    await deleteSoftware(req.params.id);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.get('/knowledge', authMiddleware, async (_req, res) => {
  try {
    const rows = await getKnowledgeArticles();
    res.json({ data: rows, total: rows.length });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.post('/knowledge', authMiddleware, async (req, res) => {
  try {
    if (!req.body.title?.trim() || !req.body.content?.trim()) {
      return res.status(400).json({ error: 'Title and content are required' });
    }
    const data = await upsertKnowledgeArticle(null, req.body, true);
    res.status(201).json({ data });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.put('/knowledge/:id', authMiddleware, async (req, res) => {
  try {
    if (!req.body.title?.trim() || !req.body.content?.trim()) {
      return res.status(400).json({ error: 'Title and content are required' });
    }
    const data = await upsertKnowledgeArticle(req.params.id, req.body, false);
    if (!data) return res.status(404).json({ error: 'Not found' });
    res.json({ data, success: true });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.delete('/knowledge/:id', authMiddleware, async (req, res) => {
  try {
    await deleteKnowledgeArticle(req.params.id);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.post('/datacenter-hardware', authMiddleware, async (req, res) => {
  try {
    const data = await upsertDatacenter(null, req.body, true);
    res.status(201).json({ data });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.put('/datacenter-hardware/:id', authMiddleware, async (req, res) => {
  try {
    const data = await upsertDatacenter(req.params.id, req.body, false);
    if (!data) return res.status(404).json({ error: 'Not found' });
    res.json({ data, success: true });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.delete('/datacenter-hardware/:id', authMiddleware, async (req, res) => {
  try {
    await deleteDatacenter(req.params.id);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.get('/approvals', authMiddleware, async (req, res) => {
  try {
    const status = req.query.status || null;
    const rows = await getApprovals(status);
    res.json({ data: rows, total: rows.length });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.post('/approvals', authMiddleware, async (req, res) => {
  try {
    const body = {
      ...req.body,
      requested_by: req.body.requested_by || req.auth.loginId,
      requested_by_name: req.body.requested_by_name || req.auth.displayName,
    };
    const data = await createApprovalRequest(body);
    res.status(201).json({ data });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.post('/approvals/:id/approve', authMiddleware, engineerOrAdminMiddleware, async (req, res) => {
  try {
    const data = await reviewApproval(req.params.id, 'approved', req.auth);
    if (!data) return res.status(404).json({ error: 'Not found' });
    res.json({ data, success: true });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.post('/approvals/:id/reject', authMiddleware, engineerOrAdminMiddleware, async (req, res) => {
  try {
    const data = await reviewApproval(req.params.id, 'rejected', req.auth);
    if (!data) return res.status(404).json({ error: 'Not found' });
    res.json({ data, success: true });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.get('/admin/users', authMiddleware, adminMiddleware, async (_req, res) => {
  try {
    const rows = await getUsers();
    res.json({ data: rows });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.get('/admin/control', authMiddleware, adminMiddleware, async (_req, res) => {
  try {
    const summary = await getDashboardSummary();
    const approvals = await getApprovals('pending');
    res.json({
      ...summary,
      pendingApprovals: approvals.length,
      controllerAccess: true,
      permissions: ['edit_assets', 'delete_assets', 'approve_requests', 'manage_users', 'view_reports'],
    });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.get('/dashboard/summary', authMiddleware, async (req, res) => {
  try {
    res.json(await getDashboardSummary(req.auth));
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.get('/dashboard/charts', authMiddleware, async (req, res) => {
  try {
    res.json(await getDashboardCharts(req.auth));
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.get('/dashboard/health', authMiddleware, async (_req, res) => {
  try {
    res.json(await getSystemHealthBar());
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.get('/dashboard/operations', authMiddleware, engineerOrAdminMiddleware, async (_req, res) => {
  try {
    res.json(await getOperationsDashboard());
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.get('/notifications', authMiddleware, async (req, res) => {
  try {
    const rows = await getNotifications(req.auth.sub, req.auth.role || 'user');
    res.json({ data: rows });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.post('/notifications/read-all', authMiddleware, async (req, res) => {
  try {
    const result = await markAllNotificationsRead(req.auth.sub, req.auth.role || 'user');
    res.json({ success: true, ...result });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

router.post('/notifications/:id/read', authMiddleware, async (req, res) => {
  try {
    await markNotificationRead(req.params.id);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: formatDbError(e) });
  }
});

export default router;
