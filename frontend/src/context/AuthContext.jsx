import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('worklx_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('worklx_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('worklx_token')));

  const persistAuth = useCallback((nextToken, nextUser) => {
    setToken(nextToken);
    setUser(nextUser);
    localStorage.setItem('worklx_token', nextToken);
    localStorage.setItem('worklx_user', JSON.stringify(nextUser));
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('worklx_token');
    localStorage.removeItem('worklx_user');
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function verifySession() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.get('/auth/me');
        if (!cancelled) {
          setUser(res.data.user);
          localStorage.setItem('worklx_user', JSON.stringify(res.data.user));
        }
      } catch {
        if (!cancelled) {
          logout();
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    verifySession();
    return () => {
      cancelled = true;
    };
  }, [token, logout]);

  const loginByRole = useCallback(
    async (role, email, password) => {
      const res = await api.post(`/auth/login/${role}`, { email, password });
      persistAuth(res.data.token, res.data.user);
      return res.data.user;
    },
    [persistAuth]
  );

  const registerByRole = useCallback(
    async (role, payload) => {
      const res = await api.post(`/auth/register/${role}`, payload);
      persistAuth(res.data.token, res.data.user);
      return res.data.user;
    },
    [persistAuth]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        loginByRole,
        registerByRole,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
