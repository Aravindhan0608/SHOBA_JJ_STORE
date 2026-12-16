import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { fetchCurrentAdmin, loginAdmin, logoutAdmin } from '../services/adminAuthService';
import {
  getEffectiveAdminAuthLoading,
  shouldCheckAdminSession,
} from '../utils/adminAuthUtils';

const AdminAuthContext = createContext(null);

// Deduplicates concurrent startup session checks (e.g. React StrictMode double-invocation in dev).
let inFlightInitialCheck = null;

function runInitialSessionCheck() {
  if (!inFlightInitialCheck) {
    inFlightInitialCheck = fetchCurrentAdmin().finally(() => {
      inFlightInitialCheck = null;
    });
  }
  return inFlightInitialCheck;
}

export function AdminAuthProvider({ children }) {
  const { pathname } = useLocation();
  const [admin, setAdmin] = useState(null);
  const [sessionChecked, setSessionChecked] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const loggingOutRef = useRef(false);

  useEffect(() => {
    if (!shouldCheckAdminSession({ pathname, sessionChecked })) {
      return undefined;
    }

    let active = true;

    async function verifySession() {
      try {
        const data = await runInitialSessionCheck();
        if (!active) return;
        if (data?.success && data?.admin) {
          setAdmin({ id: data.admin.id, email: data.admin.email });
        } else {
          setAdmin(null);
        }
      } catch {
        // 401 or network/server errors leave admin unauthenticated.
        if (active) setAdmin(null);
      } finally {
        if (active) setSessionChecked(true);
      }
    }

    verifySession();
    return () => {
      active = false;
    };
  }, [pathname, sessionChecked]);

  const login = useCallback(async ({ email, password }) => {
    const loginResponse = await loginAdmin({ email, password });
    if (!loginResponse?.success) {
      throw new Error('Unexpected response from server. Please try again.');
    }

    // Confirm protected session via /api/admin/me rather than trusting login response alone.
    const meResponse = await fetchCurrentAdmin();
    if (!meResponse?.success || !meResponse?.admin) {
      setAdmin(null);
      throw new Error('Session verification failed. Please ensure cookies are enabled and try again.');
    }

    const authenticatedAdmin = {
      id: meResponse.admin.id,
      email: meResponse.admin.email,
    };
    setAdmin(authenticatedAdmin);
    setSessionChecked(true);
    return authenticatedAdmin;
  }, []);

  const logout = useCallback(async () => {
    if (loggingOutRef.current) return false;
    loggingOutRef.current = true;
    setLoggingOut(true);

    try {
      await logoutAdmin();
      setAdmin(null);
      setSessionChecked(true);
      return true;
    } catch (err) {
      // If session is already invalid/expired on the server, clear local state cleanly.
      if (err?.response?.status === 401) {
        setAdmin(null);
        setSessionChecked(true);
        return true;
      }
      throw err;
    } finally {
      loggingOutRef.current = false;
      setLoggingOut(false);
    }
  }, []);

  const loading = getEffectiveAdminAuthLoading({ pathname, sessionChecked });

  const value = useMemo(
    () => ({
      admin,
      isAuthenticated: Boolean(admin),
      loading,
      loggingOut,
      login,
      logout,
    }),
    [admin, loading, loggingOut, login, logout]
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used inside <AdminAuthProvider>');
  }
  return ctx;
}
