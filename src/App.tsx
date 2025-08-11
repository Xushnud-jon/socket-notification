// import React from 'react';  // bu qatordan voz keching

import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Login } from './components/Login';
import { AdminPage } from './components/AdminPage';
import { UserPage } from './components/UserPage';
import { type UserRole } from './types';

function AppContent() {
  const { authState, login, logout } = useAuth();

  const handleLogin = (role: UserRole, userId: string) => {
    login(role, userId);
  };

  const handleLogout = () => {
    logout();
  };

  if (!authState.role || !authState.userId) {
    return <Login onLogin={handleLogin} />;
  }

  if (authState.role === 'admin') {
    return <AdminPage onLogout={handleLogout} />;
  }

  return (
    <UserPage 
      userId={authState.userId} 
      onLogout={handleLogout} 
    />
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
