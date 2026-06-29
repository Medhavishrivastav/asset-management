import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api, setToken, setStoredUser, getStoredUser } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .me()
      .then((res) => {
        setUser(res.user);
        setStoredUser(res.user);
        setError(null);
      })
      .catch((err) => {
        setToken(null);
        setStoredUser(null);
        setUser(null);
        setError(err.message || 'Failed to connect to backend server');
      })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (loginId, password) => {
    const res = await api.login(String(loginId ?? '').trim(), String(password ?? ''));
    setToken(res.token);
    setStoredUser(res.user);
    setUser(res.user);
    return res.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } catch {
      /* ignore */
    }
    setToken(null);
    setStoredUser(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async (nextUser) => {
    if (nextUser) {
      setUser(nextUser);
      setStoredUser(nextUser);
      return nextUser;
    }
    const res = await api.me();
    setUser(res.user);
    setStoredUser(res.user);
    return res.user;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        logout,
        refreshUser,
        isAdmin: user?.isAdmin,
        isServiceEngineer: user?.isServiceEngineer,
        isUser: Boolean(user && !user.isAdmin && !user.isServiceEngineer),
        role: user?.role,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
