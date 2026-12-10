import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext();

const parseStoredJson = (key) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : null;
  } catch {
    localStorage.removeItem(key);
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => parseStoredJson('user'));
  const [donorProfile, setDonorProfile] = useState(() => parseStoredJson('donorProfile'));
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);
  const skipNextCheckRef = useRef(false);

  const clearSessionState = useCallback(() => {
    setUser(null);
    setToken(null);
    setDonorProfile(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('donorProfile');
  }, []);

  const syncUserStorage = useCallback((userData, donorData) => {
    setUser(userData);
    setDonorProfile(donorData || null);
    localStorage.setItem('user', JSON.stringify(userData));
    if (donorData) {
      localStorage.setItem('donorProfile', JSON.stringify(donorData));
    } else {
      localStorage.removeItem('donorProfile');
    }
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearSessionState();
    };
    window.addEventListener('bloodhero:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('bloodhero:unauthorized', handleUnauthorized);
  }, [clearSessionState]);

  // Validate stored token on mount / token restore
  useEffect(() => {
    let active = true;

    const checkAuth = async () => {
      if (!token) {
        if (active) setLoading(false);
        return;
      }

      if (skipNextCheckRef.current) {
        skipNextCheckRef.current = false;
        if (active) setLoading(false);
        return;
      }

      try {
        const res = await authService.getMe();
        if (active && res.success) {
          syncUserStorage(res.user, res.donorProfile || null);
        }
      } catch (error) {
        const status = error.response?.status;
        console.error('Session validation error:', error.message);
        // Only invalidate session on explicit auth failure; preserve state on transient network/5xx errors
        if (active && (status === 401 || status === 403)) {
          clearSessionState();
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    checkAuth();
    return () => {
      active = false;
    };
  }, [token, syncUserStorage, clearSessionState]);

  const loginUser = (userData, userToken, donorData = null) => {
    skipNextCheckRef.current = true;
    setToken(userToken);
    localStorage.setItem('token', userToken);
    syncUserStorage(userData, donorData);
  };

  const logout = async () => {
    try {
      if (token) await authService.logout();
    } catch {
      // Ignore network logout error
    }
    clearSessionState();
  };

  const refreshUser = async () => {
    try {
      const res = await authService.getMe();
      if (res.success) {
        syncUserStorage(res.user, res.donorProfile || null);
      }
    } catch (e) {
      console.error('Error refreshing user:', e);
    }
  };

  const updateDonorLocally = (donor) => {
    setDonorProfile(donor || null);
    if (donor) {
      localStorage.setItem('donorProfile', JSON.stringify(donor));
    } else {
      localStorage.removeItem('donorProfile');
    }
  };

  const value = {
    user,
    token,
    donorProfile,
    loading,
    isLoggedIn: Boolean(user && token),
    isVerified: Boolean(user && user.isEmailVerified),
    isAdmin: Boolean(user && user.role === 'admin'),
    isDonor: Boolean(donorProfile),
    loginUser,
    logout,
    refreshUser,
    updateDonorLocally
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
