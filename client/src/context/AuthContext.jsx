import { useState, useCallback, useMemo } from 'react';
import { login as apiLogin, logout as apiLogout, getSession, getUserPermissions } from '../data/mockData';
import { AuthContext } from './auth-context';

export function AuthProvider({ children }) {
  const existingSession = getSession();
  const [session, setSession] = useState(existingSession);
  const loading = false;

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

  const userRole = session?.user?.role;
  const permissions = useMemo(() => (userRole ? getUserPermissions(userRole) : []), [userRole]);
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
