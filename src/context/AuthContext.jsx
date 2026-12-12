import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { authService } from '../services/authService';
import {
  getAuthToken,
  getStoredAuthJson,
  isPersistentSession,
  saveAuthSession,
  updateStoredAuthUser,
  updateStoredDonorProfile,
  clearAuthSession
} from '../utils/authStorage';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => getStoredAuthJson('user'));
  const [donorProfile, setDonorProfile] = useState(() => getStoredAuthJson('donorProfile'));
  const [token, setToken] = useState(() => getAuthToken());
  const [loading, setLoading] = useState(true);
  const skipNextCheckRef = useRef(false);
  const persistentRef = useRef(isPersistentSession());

  const clearSessionState = useCallback(() => {
    setUser(null);
    setToken(null);
    setDonorProfile(null);
    clearAuthSession();
  }, []);

  const syncUserStorage = useCallback((userData, donorData) => {
    setUser(userData);
    setDonorProfile(donorData || null);
    updateStoredAuthUser(userData, donorData);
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

  const loginUser = (userData, userToken, donorData = null, rememberMe = true) => {
    skipNextCheckRef.current = true;
    persistentRef.current = Boolean(rememberMe);
    saveAuthSession({
      token: userToken,
      user: userData,
      donorProfile: donorData,
      persistent: persistentRef.current
    });
    setToken(userToken);
    setUser(userData);
    setDonorProfile(donorData || null);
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
    updateStoredDonorProfile(donor);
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
