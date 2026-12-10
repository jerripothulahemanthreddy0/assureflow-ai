import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User } from '../types';
import { authService } from '../services/authService';
import { profileService } from '../services/profileService';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = authService.getToken();
    const savedUser = authService.getCurrentUser();

    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(savedUser);
      // Verify and refresh profile from backend
      profileService.getMyProfile()
        .then((profile) => {
          const updatedUser: User = {
            id: profile.id,
            email: profile.email,
            fullName: profile.fullName,
            headline: profile.headline,
            phone: profile.phone,
            role: profile.role,
          };
          setUser(updatedUser);
          localStorage.setItem('careerpilot_user', JSON.stringify(updatedUser));
        })
        .catch(() => {
          // If token expired or invalid, keep state or let 401 interceptor handle
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    const authData = await authService.login(email, password);
    setToken(authData.token);
    setUser({
      id: authData.id,
      email: authData.email,
      fullName: authData.fullName,
      role: authData.role,
    });
  };

  const register = async (fullName: string, email: string, password: string) => {
    await authService.register(fullName, email, password);
  };

  const logout = () => {
    authService.logout();
    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    if (!token) return;
    try {
      const profile = await profileService.getMyProfile();
      const updatedUser: User = {
        id: profile.id,
        email: profile.email,
        fullName: profile.fullName,
        headline: profile.headline,
        phone: profile.phone,
        role: profile.role,
      };
      setUser(updatedUser);
      localStorage.setItem('careerpilot_user', JSON.stringify(updatedUser));
    } catch (e) {
      console.error('Failed to refresh user profile', e);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        loading,
        login,
        register,
        logout,
        refreshUser,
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
