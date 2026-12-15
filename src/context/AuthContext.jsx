import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { isFirebaseConfigured } from '@/services/firebase/config';
import {
  getUserClaimsRole,
  loginWithEmail,
  logoutUser,
  requestPasswordReset,
  resendVerificationEmail,
  subscribeToAuthState,
} from '@/services/firebase/authService';
import { hasPermission as checkPermission, isValidRole } from '@/utils/permissions';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  const syncUserClaims = useCallback(async (firebaseUser, forceRefresh = false) => {
    if (!firebaseUser) {
      setUser(null);
      setRole(null);
      setAuthLoading(false);
      return;
    }

    try {
      const claimRole = await getUserClaimsRole(firebaseUser, forceRefresh);
      setUser(firebaseUser);
      setRole(isValidRole(claimRole) ? claimRole : null);
      setAuthError(null);
    } catch (err) {
      setUser(firebaseUser);
      setRole(null);
      setAuthError(err?.message || 'Unable to verify user permissions.');
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToAuthState((firebaseUser) => {
      syncUserClaims(firebaseUser, false);
    });
    return () => unsubscribe();
  }, [syncUserClaims]);

  const login = async (email, password) => {
    const loggedInUser = await loginWithEmail(email, password);
    await syncUserClaims(loggedInUser, true);
    return loggedInUser;
  };

  const logout = async () => {
    await logoutUser();
    setUser(null);
    setRole(null);
  };

  const resetPassword = async (email) => {
    await requestPasswordReset(email);
  };

  const sendVerification = async () => {
    if (!user) return;
    await resendVerificationEmail(user);
  };

  const refreshSession = async () => {
    if (!user) return;
    await user.reload();
    await syncUserClaims(user, true);
  };

  const can = useCallback(
    (permission) => checkPermission(role, permission),
    [role]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        authLoading,
        authError,
        isAuthenticated: Boolean(user),
        isFirebaseConfigured,
        login,
        logout,
        resetPassword,
        sendVerification,
        refreshSession,
        can,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
