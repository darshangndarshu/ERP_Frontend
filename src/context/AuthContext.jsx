import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { message } from 'antd';
import { authApi } from '../api/erpApi';
import { setTokens, clearTokens, getAccessToken, getRefreshToken } from '../api/apiClient';

const AuthContext = createContext();

export const DEMO_ACCOUNTS = {
  admin: {
    identifier: 'admin@akkhor.edu.in',
    password: 'Admin@123',
    label: 'Admin',
    name: 'Dr. Rajesh Sharma',
    id: 'ADM001',
    color: '#6366F1',
  },
  teacher: {
    identifier: 'jennyfar.lopez@akkhor.edu.in',
    password: 'Teacher@123',
    label: 'Teacher',
    name: 'Jennyfar Lopez',
    id: 'TCH01',
    color: '#10B981',
  },
  student: {
    identifier: 'kazifahim93@gmail.com',
    password: 'Parent@123',
    label: 'Parents / Student',
    name: 'Kazi Fahim',
    id: 'PAR901',
    color: '#06B6D4',
  },
  studentOnly: {
    identifier: 'richi.hassan@akkhor.edu.in',
    password: 'Student@123',
    label: 'Student',
    name: 'Richi Hassan',
    id: '1250',
    color: '#F59E0B',
  },
};

const mapBackendRoleToView = (backendRole) => {
  if (backendRole === 'ADMIN') return 'admin';
  if (backendRole === 'TEACHER') return 'teacher';
  return 'student';
};

const formatUser = (rawUser) => {
  if (!rawUser) return null;
  const roleLabel =
    rawUser.role === 'ADMIN'
      ? 'Admin'
      : rawUser.role === 'TEACHER'
      ? 'Teacher'
      : rawUser.role === 'PARENT'
      ? 'Parents'
      : 'Student';

  return {
    ...rawUser,
    name: rawUser.displayName || rawUser.name,
    roleLabel,
    backendRole: rawUser.role,
    avatar: rawUser.avatarUrl || rawUser.avatar || '/assets/avatars/parent.svg',
    unreadNotices: rawUser.unreadNotices ?? 0,
    unreadMessages: rawUser.unreadMessages ?? 0,
  };
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState('student');
  const [loading, setLoading] = useState(true);

  const applySession = useCallback((rawUser, tokens) => {
    if (tokens) setTokens(tokens);
    const formatted = formatUser(rawUser);
    setUser(formatted);
    setRole(mapBackendRoleToView(rawUser.role));
    return formatted;
  }, []);

  // Restore session on app startup
  useEffect(() => {
    const restoreSession = async () => {
      const token = getAccessToken();
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await authApi.me();
        if (res?.data) {
          applySession(res.data);
        }
      } catch {
        clearTokens();
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    restoreSession();
  }, [applySession]);

  const login = useCallback(
    async (identifier, password) => {
      const res = await authApi.login(identifier, password);
      const { user: rawUser, accessToken, refreshToken } = res.data;
      return applySession(rawUser, { accessToken, refreshToken });
    },
    [applySession]
  );

  const loginAsDemo = useCallback(
    async (roleKey) => {
      const demo = DEMO_ACCOUNTS[roleKey];
      if (!demo) return null;
      return login(demo.identifier, demo.password);
    },
    [login]
  );

  // Keeps the convenient role switcher in TopNavbar/Sidebar backed by real JWT sessions
  const switchRole = useCallback(
    async (newRole) => {
      if (!['admin', 'teacher', 'student'].includes(newRole)) return;
      if (role === newRole && user) return;
      try {
        await loginAsDemo(newRole);
      } catch (err) {
        message.error(err.message || 'Failed to switch view session');
      }
    },
    [role, user, loginAsDemo]
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout(getRefreshToken());
    } catch {
      // Ignore network errors on logout
    } finally {
      clearTokens();
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        role,
        user,
        isAuthenticated: Boolean(user),
        loading,
        login,
        loginAsDemo,
        switchRole,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
