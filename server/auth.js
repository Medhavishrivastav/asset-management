import crypto from 'crypto';

const SECRET = process.env.JWT_SECRET || 'asset-mgmt-local-secret-change-in-production';

function base64UrlEncode(data) {
  return Buffer.from(data)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function base64UrlDecode(data) {
  const pad = data.length % 4 ? '='.repeat(4 - (data.length % 4)) : '';
  return Buffer.from(data.replace(/-/g, '+').replace(/_/g, '/') + pad, 'base64').toString();
}

export function createToken(payload) {
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = base64UrlEncode(JSON.stringify(payload));
  const signature = base64UrlEncode(
    crypto.createHmac('sha256', SECRET).update(`${header}.${body}`).digest()
  );
  return `${header}.${body}.${signature}`;
}

export function verifyToken(token) {
  const parts = token?.split('.');
  if (!parts || parts.length !== 3) return null;
  const [header, body, signature] = parts;
  const expected = base64UrlEncode(
    crypto.createHmac('sha256', SECRET).update(`${header}.${body}`).digest()
  );
  if (signature !== expected) return null;
  try {
    const payload = JSON.parse(base64UrlDecode(body));
    if (payload.exp && Date.now() / 1000 > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

export function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const match = header.match(/Bearer\s+(.+)/i);
  if (!match) return res.status(401).json({ error: 'Unauthorized' });
  const payload = verifyToken(match[1].trim());
  if (!payload) return res.status(401).json({ error: 'Invalid or expired token' });
  req.auth = payload;
  next();
}

export function adminMiddleware(req, res, next) {
  if (req.auth?.role !== 'admin') {
    return res.status(403).json({ error: 'Admin controller access required' });
  }
  next();
}

export function engineerOrAdminMiddleware(req, res, next) {
  const role = req.auth?.role;
  if (role === 'admin' || role === 'service_engineer') return next();
  return res.status(403).json({ error: 'Service engineer or admin access required' });
}

export function isPortalUser(auth) {
  const role = auth?.role;
  return role !== 'admin' && role !== 'service_engineer';
}

export function userResponse(payload) {
  const role = payload.role || 'user';
  const isAdmin = role === 'admin';
  const isServiceEngineer = role === 'service_engineer';
  let label = 'ID';
  let signedInAs = `Signed in as: ${payload.loginId || ''}`;
  let portalName = 'User Portal';

  if (isAdmin) {
    label = 'Admin ID';
    signedInAs = 'Signed in as Admin';
    portalName = 'Admin Panel';
  } else if (isServiceEngineer) {
    label = 'ID';
    signedInAs = `Signed in as: ${payload.loginId || ''}`;
    portalName = 'Service Engineer';
  }

  return {
    userId: payload.sub,
    loginId: payload.loginId,
    employeeId: payload.loginId,
    displayName: payload.displayName,
    email: payload.email || '',
    department: payload.department || '',
    phone: payload.phone || '',
    role,
    isAdmin,
    isServiceEngineer,
    portalName,
    label,
    signedInAs,
  };
}
