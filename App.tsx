import React from 'react';
import { StatusBar } from 'expo-status-bar';
import './global.css';
import { AuthProvider, useAuth } from '@/contexts/auth-context';
import Login from '@/screens/Login';
import { ScreenContent } from 'components/ScreenContent';

const AppContent: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) return null; // or a loading indicator

  if (!user) {
    return <Login />;
  }

  return <ScreenContent title="Home" path="App.tsx" />;
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
      <StatusBar style="auto" />
    </AuthProvider>
  );
}
