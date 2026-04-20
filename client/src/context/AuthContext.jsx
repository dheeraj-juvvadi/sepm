import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { login as apiLogin, logout as apiLogout, getSession, getUserPermissions } from '../data/mockData';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const existing = getSession();
    if (existing) setSession(existing);
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const sess = await apiLogin(email, password);
    setSession(sess);
    return sess;
  };

  const logout = async () => {
    await apiLogout();
    setSession(null);
  };

  /** Re-read session from storage (e.g. after a role change). */
  const refreshSession = useCallback(() => {
    const existing = getSession();
    if (existing) setSession({ ...existing });
  }, []);

  const permissions = session?.user ? getUserPermissions(session.user.role) : [];
  const hasPermission = useCallback((perm) => permissions.includes(perm), [permissions]);

  return (
    <AuthContext.Provider value={{
      session,
      user: session?.user,
      tenant: session?.tenant,
      login,
      logout,
      loading,
      isAuthenticated: !!session,
      permissions,
      hasPermission,
      refreshSession,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
