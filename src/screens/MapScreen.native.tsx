import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Modal,
  Pressable,
  ScrollView,
  Animated,
  Linking,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../contexts/auth-context';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

const foodTypes = ['全部', '飲料', '便當', '甜點', '麵食', '沙拉'];

type MapScreenProps = {
  onOpenSettings?: () => void;
  onViewProduct?: (productId: string) => void;
};

const MapScreen: React.FC<MapScreenProps> = ({ onOpenSettings, onViewProduct }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [signOutConfirmOpen, setSignOutConfirmOpen] = useState(false);
  const [selectedDiscount, setSelectedDiscount] = useState<number | null>(null);
  const [selectedTypes, setSelectedTypes] = useState<string[]>(['全部']);
  const [selectedDistance, setSelectedDistance] = useState<number>(3);
  const [selectedStore, setSelectedStore] = useState<any | null>(null);
  const sheetAnim = useState(new Animated.Value(0))[0];

  const resetFilters = () => {
    setSelectedDiscount(null);
    setSelectedTypes(['全部']);
    setSelectedDistance(3);
  };

  const toggleType = (type: string) => {
    if (type === '全部') {
      setSelectedTypes(['全部']);
      return;
    }
    const hasAll = selectedTypes.includes('全部');

    let next = [...selectedTypes];
    if (hasAll) next = [];
    if (next.includes(type)) next = next.filter((t) => t !== type);
    else next.push(type);
    if (next.length === 0) next = ['全部'];
    setSelectedTypes(next);
  };

  const { signOut } = useAuth();

  // Sample store data
  const stores = [
    {
      id: 's1',
      name: '幸福麵包店',
      rating: 4.5,
      distanceMeters: 350,
      coordinate: { latitude: 25.033, longitude: 121.5654 },
      items: [
        { id: 'p1', name: '綜合麵包袋', price: 50, original: 120, available: true },
        { id: 'p2', name: '便當組合', price: 60, original: 130, available: true },
      ],
    },
    {
      id: 's2',
      name: '小吃攤',
      rating: 4.1,
      distanceMeters: 420,
      coordinate: { latitude: 25.0325, longitude: 121.567 },
      items: [{ id: 'p3', name: '手工甜點', price: 40, original: 90, available: false }],
    },
  ];

  const openSheet = (store: any) => {
    setSelectedStore(store);
    Animated.timing(sheetAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
  };

  const closeSheet = () => {
    Animated.timing(sheetAnim, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => {
      setSelectedStore(null);
    });
  };

  const sheetTranslateY = sheetAnim.interpolate({ inputRange: [0, 1], outputRange: [400, 0] });

  const openNavigation = (lat: number, lng: number) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    Linking.openURL(url).catch((e) => console.warn('Failed to open maps', e));
  };

  return (
    <View style={styles.container}>
      {/* Top row with title and action icons */}
      <View style={styles.topRow}>
        <Text style={styles.appTitle}>友善時光地圖</Text>
        <View style={styles.topActions}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => {
              if (onOpenSettings) onOpenSettings();
            }}>
            <MaterialIcons name="settings" size={22} color="#333" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.iconButton, { marginLeft: 8 }]}
            onPress={() => setSignOutConfirmOpen(true)}>
            <MaterialIcons name="logout" size={22} color="#333" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Search header */}
      <View style={styles.header}>
        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <MaterialIcons name="search" size={20} color="#888" style={{ marginRight: 8 }} />
            <TextInput
              placeholder="搜尋附近餐廳或餐點"
              value={searchQuery}
              onChangeText={setSearchQuery}
              style={styles.searchInput}
              returnKeyType="search"
            />
          </View>

          <TouchableOpacity style={styles.filterButton} onPress={() => setFilterOpen(true)}>
            <MaterialIcons name="filter-list" size={22} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Native Map View */}
      <View style={{ flex: 1 }}>
        <MapView
          provider={PROVIDER_GOOGLE}
          style={{ flex: 1 }}
          initialRegion={{
            latitude: 25.033,
            longitude: 121.5654,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}>
          {stores.map((s) => (
            <Marker
              key={s.id}
              coordinate={s.coordinate}
              pinColor={s.items.some((it: any) => it.available) ? 'green' : 'red'}
              onPress={() => openSheet(s)}
            />
          ))}
        </MapView>
      </View>

      {/* Filter Modal */}
      <Modal visible={filterOpen} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>篩選</Text>
            <ScrollView>
              <Text style={styles.sectionTitle}>折扣比例</Text>
              <View style={styles.row}>
                {[10, 20, 30, 50].map((p) => (
                  <Pressable
                    key={p}
                    style={[styles.chip, selectedDiscount === p && styles.chipActive]}
                    onPress={() => setSelectedDiscount(selectedDiscount === p ? null : p)}>
                    <Text style={selectedDiscount === p ? styles.chipTextActive : styles.chipText}>
                      {p}%
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.sectionTitle}>餐點類型</Text>
              <View style={styles.rowWrap}>
                {foodTypes.map((t) => (
                  <Pressable
                    key={t}
                    onPress={() => toggleType(t)}
                    style={[styles.chip, selectedTypes.includes(t) && styles.chipActive]}>
                    <Text
                      style={selectedTypes.includes(t) ? styles.chipTextActive : styles.chipText}>
                      {t}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.sectionTitle}>距離</Text>
              <View style={styles.row}>
                {[1, 3, 5, 10].map((d) => (
                  <Pressable
                    key={d}
                    style={[styles.chip, selectedDistance === d && styles.chipActive]}
                    onPress={() => setSelectedDistance(d)}>
                    <Text style={selectedDistance === d ? styles.chipTextActive : styles.chipText}>
                      {d} km
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity style={styles.resetBtn} onPress={resetFilters}>
                <Text style={styles.resetText}>重設</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.applyBtn} onPress={() => setFilterOpen(false)}>
                <Text style={styles.applyText}>套用</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Sign-out confirmation modal */}
      <Modal visible={signOutConfirmOpen} animationType="fade" transparent>
        <View style={styles.confirmOverlay}>
          <View style={styles.confirmBox}>
            <Text style={styles.confirmTitle}>確定要登出嗎？</Text>
            <View style={styles.confirmRow}>
              <TouchableOpacity
                style={styles.confirmCancel}
                onPress={() => setSignOutConfirmOpen(false)}>
                <Text style={styles.confirmCancelText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmOk}
                onPress={async () => {
                  setSignOutConfirmOpen(false);
                  try {
                    await signOut();
                  } catch (e) {
                    console.warn('Sign out failed', e);
                  }
                }}>
                <Text style={styles.confirmOkText}>登出</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Bottom sheet for selected store */}
      {selectedStore && (
        <Animated.View
          style={[styles.sheetContainer, { transform: [{ translateY: sheetTranslateY }] }]}>
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>
              {selectedStore.name} | ⭐{selectedStore.rating} | 距離 {selectedStore.distanceMeters}m
            </Text>
            <TouchableOpacity onPress={closeSheet}>
              <MaterialIcons name="close" size={22} color="#333" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.sheetBody}>
            <Text style={{ fontWeight: '700', marginBottom: 8 }}>剩餘餐點：</Text>
            {selectedStore.items.map((it: any) => (
              <View key={it.id} style={styles.itemRow}>
                <Text style={styles.itemName}>
                  {it.available ? '🍞' : '🔴'} {it.name}
                </Text>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.itemPrice}>NT${it.price}</Text>
                  <Text style={styles.itemOriginal}>原價 NT${it.original}</Text>
                </View>
              </View>
            ))}
          </ScrollView>

          <View style={styles.sheetFooter}>
            <TouchableOpacity
              style={styles.detailsBtn}
              onPress={() => {
                const first = selectedStore.items[0];
                if (first && typeof onViewProduct === 'function') {
                  onViewProduct(first.id);
                }
                closeSheet();
              }}>
              <Text style={styles.detailsText}>查看詳情</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.navigateBtn}
              onPress={() =>
                openNavigation(
                  selectedStore.coordinate.latitude,
                  selectedStore.coordinate.longitude
                )
              }>
              <Text style={styles.navigateText}>開啟導航</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { paddingHorizontal: 16, paddingBottom: 12, backgroundColor: '#f8faf9' },
  topRow: {
    paddingTop: 48,
    paddingHorizontal: 16,
    paddingBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topActions: { flexDirection: 'row', alignItems: 'center' },
  iconButton: { backgroundColor: 'transparent', padding: 6, borderRadius: 8 },
  appTitle: { fontSize: 20, fontWeight: '700' },
  searchRow: { flexDirection: 'row', alignItems: 'center' },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  searchInput: { flex: 1, fontSize: 14 },
  filterButton: {
    marginLeft: 8,
    backgroundColor: '#0ea5a4',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: '#fff',
    maxHeight: '70%',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    padding: 16,
  },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
  sectionTitle: { fontSize: 14, fontWeight: '600', marginTop: 8, marginBottom: 8 },
  row: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginRight: 8,
    marginBottom: 8,
  },
  chipActive: { backgroundColor: '#0ea5a4', borderColor: '#0ea5a4' },
  chipText: { color: '#333' },
  chipTextActive: { color: '#fff' },

  modalFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  resetBtn: { padding: 12 },
  resetText: { color: '#666' },
  applyBtn: {
    backgroundColor: '#0ea5a4',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  applyText: { color: '#fff', fontWeight: '600' },

  confirmOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmBox: { width: '80%', backgroundColor: '#fff', padding: 16, borderRadius: 12 },
  confirmTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12, textAlign: 'center' },
  confirmRow: { flexDirection: 'row', justifyContent: 'space-between' },
  confirmCancel: { paddingVertical: 10, paddingHorizontal: 18, borderRadius: 8 },
  confirmCancelText: { color: '#666' },
  confirmOk: {
    backgroundColor: '#ef4444',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 8,
  },
  confirmOkText: { color: '#fff', fontWeight: '700' },
  sheetContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#fff',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    maxHeight: 400,
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  sheetTitle: { fontSize: 16, fontWeight: '700' },
  sheetBody: { maxHeight: 220, paddingHorizontal: 12, paddingVertical: 8 },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f2f2f2',
  },
  itemName: { fontSize: 14 },
  itemPrice: { fontSize: 14, fontWeight: '700' },
  itemOriginal: { fontSize: 12, color: '#999' },
  sheetFooter: { flexDirection: 'row', justifyContent: 'space-between', padding: 12 },
  detailsBtn: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#0ea5a4',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  detailsText: { color: '#0ea5a4', fontWeight: '700' },
  navigateBtn: {
    backgroundColor: '#0ea5a4',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  navigateText: { color: '#fff', fontWeight: '700' },
});

export default MapScreen;
