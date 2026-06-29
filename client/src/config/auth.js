/** Must match server authConfig.js */
export const ADMIN_LOGIN_ID = 'admin';
export const SERVICE_ENGINEER_LOGIN_ID = '8001';

export function resolveRole(loginId) {
  const id = String(loginId ?? '').trim();
  if (id.toLowerCase() === ADMIN_LOGIN_ID.toLowerCase()) return 'admin';
  if (id === SERVICE_ENGINEER_LOGIN_ID) return 'service_engineer';
  return 'user';
}
