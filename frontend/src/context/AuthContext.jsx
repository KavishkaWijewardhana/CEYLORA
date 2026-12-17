import { createContext, useCallback, useEffect, useState } from 'react';
import { AUTH_TOKEN_KEY, clearAllApiCache } from '../services/api';
import { authService } from '../services/authService';

export const AuthContext = createContext(null);

export const ROLE_HOME_PATHS = {
  admin: '/admin',
  tourist: '/tourist',
  hotel: '/hotel',
  guide: '/guide',
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [roleSummary, setRoleSummary] = useState({});
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const data = await authService.getMe();
      setUser(data?.user || null);
      setRoleSummary(data?.roleSummary || {});
      return data?.user || null;
    } catch {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      setUser(null);
      setRoleSummary({});
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (credentials) => {
    const res = await authService.login(credentials);
    const { user: loggedUser, token } = res.data || {};
    if (token) {
      localStorage.setItem(AUTH_TOKEN_KEY, token);
    }
    setUser(loggedUser || null);
    await refreshUser();
    return loggedUser;
  };

  const register = async (payload) => {
    const res = await authService.register(payload);
    return res;
  };

  const verifyEmail = async (payload) => {
    const res = await authService.verifyEmail(payload);
    const { user: verifiedUser, token } = res.data || {};
    if (token) {
      localStorage.setItem(AUTH_TOKEN_KEY, token);
    }
    setUser(verifiedUser || null);
    await refreshUser();
    return verifiedUser;
  };

  const resendVerification = async (email) => authService.resendVerification(email);

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      clearAllApiCache();
      setUser(null);
      setRoleSummary({});
    }
  };

  const updateProfile = async (payload) => {
    const res = await authService.updateProfile(payload);
    const updatedUser = res.data?.user;
    if (updatedUser) {
      setUser(updatedUser);
    }
    return res;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        roleSummary,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        verifyEmail,
        resendVerification,
        logout,
        updateProfile,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
