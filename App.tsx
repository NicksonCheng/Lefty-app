import { StatusBar } from 'expo-status-bar';
import './global.css';
import React, { useState } from 'react';
import { AuthProvider, useAuth } from '@/contexts/auth-context';
import SplashScreen from '@/screens/SplashScreen';
import Login from '@/screens/Login';
import HomeTabsScreen from '@/screens/HomeTabsScreen';
import SetUpMerchant from '@/screens/SetUpMerchant';
import MerchantDashboard from '@/screens/MerchantDashboard';
import ProductForm from '@/screens/ProductForm';

const AppContent: React.FC = () => {
  const { user, loading, updateMerchantId } = useAuth();
  const [showSplash, setShowSplash] = useState(true);
  const [currentScreen, setCurrentScreen] = useState<'setup' | 'dashboard' | 'add' | 'edit'>(
    'dashboard'
  );
  const [editingProduct, setEditingProduct] = useState<any>(null);

  // Show loading screen while checking auth
  if (loading) {
    return null;
  }

  // Show splash screen first
  if (showSplash) {
    return <SplashScreen onEnter={() => setShowSplash(false)} />;
  }

  // Show login if no user
  if (!user) {
    return <Login />;
  }

  // Merchant flow
  if (user.role === 'merchant') {
    // If no merchant_id, show setup screen
    if (!user.merchant_id) {
      return (
        <SetUpMerchant
          onComplete={(id: number) => {
            updateMerchantId(id);
            setCurrentScreen('dashboard');
          }}
        />
      );
    }

    // Show appropriate screen based on currentScreen state
    if (currentScreen === 'add' || currentScreen === 'edit') {
      return (
        <ProductForm
          merchantId={user.merchant_id}
          product={currentScreen === 'edit' ? editingProduct : undefined}
          onSuccess={() => {
            setEditingProduct(null);
            setCurrentScreen('dashboard');
          }}
          onCancel={() => {
            setEditingProduct(null);
            setCurrentScreen('dashboard');
          }}
        />
      );
    }

    // Default merchant screen: dashboard
    return (
      <MerchantDashboard
        merchantId={user.merchant_id}
        onAddProduct={() => setCurrentScreen('add')}
        onEditProduct={(product) => {
          setEditingProduct(product);
          setCurrentScreen('edit');
        }}
      />
    );
  }

  // Show home screen for regular users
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
