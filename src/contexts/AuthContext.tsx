import React, { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { type AuthState,type UserRole } from '../types';

interface AuthContextType {
  authState: AuthState;
  login: (role: UserRole, userId: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    role: null,
    userId: null,
  });

  const login = (role: UserRole, userId: string) => {
    setAuthState({ role, userId });
  };

  const logout = () => {
    setAuthState({ role: null, userId: null });
  };

  return (
    <AuthContext.Provider value={{ authState, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};