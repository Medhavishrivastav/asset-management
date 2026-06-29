/** Admin login — full controller panel */
export const ADMIN_LOGIN_ID = process.env.ADMIN_LOGIN_ID || 'admin';
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'root2026';

/** Service engineer ID — operations / monitoring dashboard */
export const SERVICE_ENGINEER_LOGIN_ID = process.env.SERVICE_ENGINEER_LOGIN_ID || '8001';

export function normalizeLoginId(id) {
  return String(id ?? '').trim();
}

export function isAdminLoginId(id) {
  return normalizeLoginId(id).toLowerCase() === ADMIN_LOGIN_ID.toLowerCase();
}

export function isServiceEngineerLoginId(id) {
  return normalizeLoginId(id) === SERVICE_ENGINEER_LOGIN_ID;
}

export function resolveRole(loginId) {
  const id = normalizeLoginId(loginId);
  if (isAdminLoginId(id)) return 'admin';
  if (id === SERVICE_ENGINEER_LOGIN_ID) return 'service_engineer';
  return 'user';
}

/** Accept any non-empty ID */
export function isValidLoginId(id) {
  return normalizeLoginId(id).length > 0;
}

/** Admin must use the configured password; other roles accept any password */
export function validateLoginCredentials(loginId, password) {
  if (!isAdminLoginId(loginId)) {
    return { ok: true };
  }
  if (String(password) === ADMIN_PASSWORD) {
    return { ok: true };
  }
  return { ok: false, error: 'Invalid admin password' };
}
