// src/screens/MapScreen.web.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  Pressable,
  ScrollView,
  Animated,
  Linking,
  Platform,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../contexts/auth-context';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// === 防止 Native 載入 ===
if (Platform.OS !== 'web') {
  throw new Error('This file is web-only');
}

// === 修復 Leaflet 圖示 ===
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// === 自訂圖示 ===
const blueIcon = new L.Icon({
  iconUrl:
    'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const greenIcon = new L.Icon({
  iconUrl:
    'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const redIcon = new L.Icon({
  iconUrl:
    'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

// === Nativewind 類別 ===
const classNames = {
  container: 'flex-1 bg-white',
  topRow: 'pt-12 px-4 pb-2 flex-row items-center justify-between',
  appTitle: 'text-xl font-bold',
  topActions: 'flex-row items-center',
  iconButton: 'p-2',
  header: 'px-4 pb-3 bg-gray-50',
  searchRow: 'flex-row items-center',
  searchBox: 'flex-1 flex-row items-center bg-white px-3 py-2 rounded-lg border border-gray-300',
  searchInput: 'flex-1 text-sm',
  filterButton: 'ml-2 bg-teal-500 p-2.5 rounded-lg',
  mapContainer: 'flex-1 min-h-[300px] relative',
  locationButton: 'absolute top-5 right-5 z-[1000] bg-blue-600 px-4 py-2 rounded-full shadow-lg',
  locationButtonText: 'text-white font-bold text-sm',
  modalOverlay: 'flex-1 bg-black/40 justify-end',
  modalContent: 'bg-white max-h-[70%] rounded-t-xl p-4',
  modalTitle: 'text-lg font-bold mb-3',
  sectionTitle: 'text-sm font-semibold mt-2 mb-2',
  row: 'flex-row gap-2 mb-2',
  rowWrap: 'flex-row flex-wrap gap-2',
  chip: 'px-3 py-2 rounded-full border border-gray-300',
  chipActive: 'bg-teal-500 border-teal-500',
  chipText: 'text-gray-700',
  chipTextActive: 'text-white font-medium',
  modalFooter: 'flex-row justify-between mt-3',
  resetBtn: 'py-3',
  resetText: 'text-gray-600',
  applyBtn: 'bg-teal-500 px-5 py-3 rounded-lg',
  applyText: 'text-white font-semibold',
  confirmOverlay: 'flex-1 bg-black/40 justify-center items-center',
  confirmBox: 'w-4/5 bg-white p-4 rounded-xl',
  confirmTitle: 'text-base font-bold text-center mb-3',
  confirmRow: 'flex-row justify-between',
  confirmCancel: 'py-2.5 px-5 rounded-lg',
  confirmCancelText: 'text-gray-600',
  confirmOk: 'bg-red-500 py-2.5 px-5 rounded-lg',
  confirmOkText: 'text-white font-bold',
  sheetContainer: 'absolute left-0 right-0 bottom-0 bg-white rounded-t-xl max-h-96 shadow-lg',
  sheetHeader: 'flex-row justify-between items-center px-3 py-2 border-b border-gray-200',
  sheetTitle: 'text-base font-bold',
  sheetBody: 'max-h-56 px-3 py-2',
  itemRow: 'flex-row justify-between items-center py-2 border-b border-gray-100',
  itemName: 'text-sm',
  itemPrice: 'text-sm font-bold',
  itemOriginal: 'text-xs text-gray-500',
  sheetFooter: 'flex-row justify-between px-3 py-3',
  detailsBtn: 'border border-teal-500 px-4 py-2.5 rounded-lg',
  detailsText: 'text-teal-500 font-bold',
  navigateBtn: 'bg-teal-500 px-4 py-2.5 rounded-lg',
  navigateText: 'text-white font-bold',
};

type MapScreenProps = {
  onOpenSettings?: () => void;
  onViewProduct?: (productId: string) => void;
};

const foodTypes = ['全部', '飲料', '便當', '甜點', '麵食', '沙拉'];

// === 內部組件：必須在 MapContainer 內 ===
function LocationFinder({ onLocation }: { onLocation: (latlng: L.LatLng) => void }) {
  useMapEvents({
    locationfound(e) {
      onLocation(e.latlng);
    },
  });
  return null;
}

function ReturnToLocationButton({ location }: { location: L.LatLng | null }) {
  const map = useMap();
  if (!location) return null;

  return (
    <TouchableOpacity
      className={classNames.locationButton}
      onPress={() => map.flyTo(location, 16, { duration: 1.5 })}>
      <Text className={classNames.locationButtonText}>我的位置</Text>
    </TouchableOpacity>
  );
}

const MapScreen: React.FC<MapScreenProps> = ({ onOpenSettings, onViewProduct }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [signOutConfirmOpen, setSignOutConfirmOpen] = useState(false);
  const [selectedDiscount, setSelectedDiscount] = useState<number | null>(null);
  const [selectedTypes, setSelectedTypes] = useState<string[]>(['全部']);
  const [selectedDistance, setSelectedDistance] = useState<number>(3);
  const [selectedStore, setSelectedStore] = useState<any | null>(null);
  const [currentLocation, setCurrentLocation] = useState<L.LatLng | null>(null);
  const sheetAnim = useState(new Animated.Value(0))[0];

  const { signOut } = useAuth();

  // === 樣板資料 ===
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

  // === 取得定位 ===
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCurrentLocation(L.latLng(pos.coords.latitude, pos.coords.longitude));
        },
        (err) => console.warn('定位失敗', err),
        { enableHighAccuracy: true }
      );
    }
  }, []);

  // === Bottom Sheet 動畫 ===
  const openSheet = (store: any) => {
    setSelectedStore(store);
    Animated.timing(sheetAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
  };

  const closeSheet = () => {
    Animated.timing(sheetAnim, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => {
      setSelectedStore(null);
    });
  };

  const sheetTranslateY = sheetAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [400, 0],
  });

  const openNavigation = (lat: number, lng: number) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    Linking.openURL(url).catch(() => {});
  };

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
    let next = hasAll ? [] : [...selectedTypes];
    if (next.includes(type)) {
      next = next.filter((t) => t !== type);
    } else {
      next.push(type);
    }
    if (next.length === 0) next = ['全部'];
    setSelectedTypes(next);
  };

  const center: [number, number] = currentLocation
    ? [currentLocation.lat, currentLocation.lng]
    : [25.033, 121.5654];

  return (
    <View className={classNames.container}>
      {/* Top Row */}
      <View className={classNames.topRow}>
        <Text className={classNames.appTitle}>友善時光地圖</Text>
        <View className={classNames.topActions}>
          <TouchableOpacity className={classNames.iconButton} onPress={onOpenSettings}>
            <MaterialIcons name="settings" size={22} color="#333" />
          </TouchableOpacity>
          <TouchableOpacity
            className={classNames.iconButton}
            style={{ marginLeft: 8 }}
            onPress={() => setSignOutConfirmOpen(true)}>
            <MaterialIcons name="logout" size={22} color="#333" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Search Header */}
      <View className={classNames.header}>
        <View className={classNames.searchRow}>
          <View className={classNames.searchBox}>
            <MaterialIcons name="search" size={20} color="#888" style={{ marginRight: 8 }} />
            <TextInput
              placeholder="搜尋附近餐廳或餐點"
              value={searchQuery}
              onChangeText={setSearchQuery}
              className={classNames.searchInput}
              returnKeyType="search"
            />
          </View>
          <TouchableOpacity className={classNames.filterButton} onPress={() => setFilterOpen(true)}>
            <MaterialIcons name="filter-list" size={22} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Leaflet Map + 內部組件 */}
      <View className={classNames.mapContainer}>
        <MapContainer center={center} zoom={16} style={{ width: '100%', height: '100%' }}>
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap"
          />

          {/* 藍點 */}
          {currentLocation && <Marker position={currentLocation} icon={blueIcon} />}

          {/* 店家 */}
          {stores.map((s) => (
            <Marker
              key={s.id}
              position={[s.coordinate.latitude, s.coordinate.longitude]}
              icon={s.items.some((i: any) => i.available) ? greenIcon : redIcon}
              eventHandlers={{ click: () => openSheet(s) }}>
              <Popup>
                <View className="p-1">
                  <Text className="font-bold">{s.name}</Text>
                  <Text className="text-xs">
                    ⭐{s.rating} | {s.distanceMeters}m
                  </Text>
                </View>
              </Popup>
            </Marker>
          ))}

          {/* 必須在 MapContainer 內 */}
          <LocationFinder onLocation={setCurrentLocation} />
          <ReturnToLocationButton location={currentLocation} />
        </MapContainer>
      </View>

      {/* === 篩選 Modal === */}
      <Modal visible={filterOpen} animationType="slide" transparent>
        <View className={classNames.modalOverlay}>
          <View className={classNames.modalContent}>
            <Text className={classNames.modalTitle}>篩選</Text>
            <ScrollView>{/* ... 你的篩選 UI ... */}</ScrollView>
            <View className={classNames.modalFooter}>
              <TouchableOpacity className={classNames.resetBtn} onPress={resetFilters}>
                <Text className={classNames.resetText}>重設</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className={classNames.applyBtn}
                onPress={() => setFilterOpen(false)}>
                <Text className={classNames.applyText}>套用</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* === 其他 Modal & Bottom Sheet（保持不變）=== */}
      {/* ... 登出、Bottom Sheet ... */}
      {selectedStore && (
        <Animated.View
          style={{ transform: [{ translateY: sheetTranslateY }] }}
          className={classNames.sheetContainer}>
          {/* ... */}
        </Animated.View>
      )}
    </View>
  );
};

export default MapScreen;
