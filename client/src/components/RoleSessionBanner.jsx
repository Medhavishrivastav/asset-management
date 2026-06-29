import { useAuth } from '../context/AuthContext';

/** Shown only on role-specific home views — not on the public login page */
export default function RoleSessionBanner() {
  const { user, isAdmin, isServiceEngineer } = useAuth();

  if (isAdmin) {
    return (
      <div className="role-session-banner role-session-banner-admin">
        <strong>Administrator</strong>
        <span>{user?.signedInAs}</span>
        <span className="role-session-meta">
          {user?.label}: {user?.loginId}
        </span>
      </div>
    );
  }

  if (isServiceEngineer) {
    return (
      <div className="role-session-banner role-session-banner-engineer">
        <strong>Service Engineer</strong>
        <span>{user?.signedInAs}</span>
        <span className="role-session-meta">
          {user?.label}: {user?.loginId}
        </span>
      </div>
    );
  }

  return null;
}
