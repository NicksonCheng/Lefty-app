import React, { useState } from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import MapScreen from './MapScreen';
import ProductScreen from './ProductScreen';
import OrderScreen from './OrderScreen';
import SettingScreen from './SettingScreen';

type TabType = 'map' | 'product' | 'order';

const HomeTabsScreen: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('map');
  const [view, setView] = useState<'tabs' | 'settings'>('tabs');
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);

  const renderScreen = () => {
    switch (activeTab) {
      case 'map':
        return (
          <MapScreen
            onOpenSettings={() => setView('settings')}
            onViewProduct={(id: string) => {
              setSelectedProduct(id);
              setActiveTab('product');
            }}
          />
        );
      case 'product':
        return <ProductScreen selectedProductId={selectedProduct ?? undefined} />;
      case 'order':
        return <OrderScreen />;
      default:
        return (
          <MapScreen
            onOpenSettings={() => setView('settings')}
            onViewProduct={(id: string) => {
              setSelectedProduct(id);
              setActiveTab('product');
            }}
          />
        );
    }
  };

  if (view === 'settings') {
    return <SettingScreen onBack={() => setView('tabs')} />;
  }

  return (
    <View style={styles.container}>
      {/* 螢幕內容 */}
      <View style={styles.screenContainer}>{renderScreen()}</View>

      {/* 底部導航欄 */}
      <View style={styles.tabBar}>
        <TabBarButton
          label="地圖"
          iconName="map"
          isActive={activeTab === 'map'}
          onPress={() => setActiveTab('map')}
        />
        <TabBarButton
          label="商品"
          iconName="store"
          isActive={activeTab === 'product'}
          onPress={() => setActiveTab('product')}
        />
        <TabBarButton
          label="訂單"
          iconName="receipt"
          isActive={activeTab === 'order'}
          onPress={() => setActiveTab('order')}
        />
      </View>
    </View>
  );
};

interface TabBarButtonProps {
  label: string;
  iconName: keyof typeof MaterialIcons.glyphMap | string;
  isActive: boolean;
  onPress: () => void;
}

const TabBarButton: React.FC<TabBarButtonProps> = ({ label, iconName, isActive, onPress }) => (
  <TouchableOpacity
    style={[styles.tabButton, isActive && styles.tabButtonActive]}
    onPress={onPress}>
    <MaterialIcons name={iconName as any} size={24} color={isActive ? '#0ea5a4' : '#999'} />
    <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>{label}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  screenContainer: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    backgroundColor: '#fff',
    paddingBottom: 10,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  tabButtonActive: {
    borderBottomColor: '#0ea5a4',
  },
  tabLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#999',
  },
  tabLabelActive: {
    color: '#0ea5a4',
    fontWeight: '600',
  },
});

export default HomeTabsScreen;
