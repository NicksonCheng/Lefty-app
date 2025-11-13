import React from 'react';
import { StatusBar } from 'expo-status-bar';
import './global.css';
import { AuthProvider, useAuth } from '@/contexts/auth-context';
import Login from '@/screens/Login';
import HomeTabsScreen from '@/screens/HomeTabsScreen';

const AppContent: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) return null;

  if (!user) {
    return <Login />;
  }

  return <HomeTabsScreen />;
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
      <StatusBar style="auto" />
    </AuthProvider>
  );
}
