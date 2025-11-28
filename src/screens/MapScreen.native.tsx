import React, { useState, useEffect, useCallback } from 'react';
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
} from 'react-native';
import { MaterialIcons, Entypo } from '@expo/vector-icons';
import { useAuth } from '../contexts/auth-context';
import { userAPI } from '../api/user';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';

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
  locationButton: 'absolute bottom-5 right-5 z-[1000] bg-white px-4 py-2 rounded-full shadow-lg',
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

// Internal component to handle map region changes
function MapRegionHandler({
  currentLocation,
  mapRef,
}: {
  currentLocation: { latitude: number; longitude: number } | null;
  mapRef: React.RefObject<MapView | null>;
}) {
  useEffect(() => {
    if (currentLocation && mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: currentLocation.latitude,
          longitude: currentLocation.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        1500
      );
    }
  }, [currentLocation, mapRef]);
  return null;
}

function ReturnToLocationButton({
  location,
  mapRef,
}: {
  location: { latitude: number; longitude: number } | null;
  mapRef: React.RefObject<MapView | null>;
}) {
  if (!location) return null;

  return (
    <TouchableOpacity
      className={classNames.locationButton}
      onPress={() =>
        mapRef.current?.animateToRegion(
          { ...location, latitudeDelta: 0.01, longitudeDelta: 0.01 },
          1500
        )
      }>
      <Entypo name="direction" size={24} color="#888" />
    </TouchableOpacity>
  );
}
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
  const [currentLocation, setCurrentLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [stores, setStores] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const sheetAnim = useState(new Animated.Value(0))[0];
  const mapRef = React.useRef<MapView>(null);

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

  // === 獲取附近店家 ===
  const fetchNearbyStores = useCallback(
    async (lat: number, lng: number) => {
      try {
        setLoading(true);
        const response = await userAPI.getNearByMeal(lat, lng, selectedDistance * 1000, 50);
        if (response.data.success && response.data.data) {
          // 轉換 API 資料格式為前端需要的格式
          const formattedStores = response.data.data.map((merchant: any) => ({
            id: `m${merchant.merchant_id}`,
            name: merchant.store_name,
            rating: 4.5, // TODO: 未來從 API 獲取
            distanceMeters: Math.round(merchant.distance_meters),
            coordinate: {
              latitude: merchant.lat,
              longitude: merchant.lng,
            },
            items: merchant.mealboxes.map((box: any) => ({
              id: `mb${box.id}`,
              name: box.name,
              price: box.discount_price,
              original: box.original_price,
              available: box.quantity > 0,
              quantity: box.quantity,
              pickup_time: box.pickup_time,
            })),
          }));
          setStores(formattedStores);
        }
      } catch (error) {
        console.error('獲取附近店家失敗:', error);
      } finally {
        setLoading(false);
      }
    },
    [selectedDistance]
  );

  // === 取得定位 ===
  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.warn('Permission to access location was denied');
        return;
      }

      let location = await Location.getCurrentPositionAsync({});
      const coords = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
      setCurrentLocation(coords);
      // 獲取附近店家
      fetchNearbyStores(coords.latitude, coords.longitude);
    })();
  }, [fetchNearbyStores]);

  // === 當距離篩選改變時重新獲取 ===
  useEffect(() => {
    if (currentLocation) {
      fetchNearbyStores(currentLocation.latitude, currentLocation.longitude);
    }
  }, [currentLocation, fetchNearbyStores]);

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
    <View className={classNames.container}>
      {/* Top row with title and action icons */}
      <View className={classNames.topRow}>
        <Text className={classNames.appTitle}>友善時光地圖</Text>
        <View className={classNames.topActions}>
          <TouchableOpacity
            className={classNames.iconButton}
            onPress={() => {
              if (onOpenSettings) onOpenSettings();
            }}>
            <MaterialIcons name="settings" size={22} color="#333" />
          </TouchableOpacity>
          <TouchableOpacity
            className={`${classNames.iconButton} ml-2`}
            onPress={() => setSignOutConfirmOpen(true)}>
            <MaterialIcons name="logout" size={22} color="#333" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Search header */}
      <View className={classNames.header}>
        <View className={classNames.searchRow}>
          <View className={classNames.searchBox}>
            <MaterialIcons name="search" size={20} color="#888" className="mr-2" />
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

      {/* Native Map View */}

      <View className={classNames.mapContainer}>
        {loading && (
          <View
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(255,255,255,0.8)',
              zIndex: 1000,
              justifyContent: 'center',
              alignItems: 'center',
            }}>
            <Text style={{ fontSize: 16, color: '#666' }}>載入中...</Text>
          </View>
        )}
        <MapView
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          style={{ flex: 1 }}
          region={
            currentLocation
              ? {
                  latitude: currentLocation.latitude,
                  longitude: currentLocation.longitude,
                  latitudeDelta: 0.01, // Default delta
                  longitudeDelta: 0.01, // Default delta
                }
              : {
                  latitude: 25.033,
                  longitude: 121.5654,
                  latitudeDelta: 0.01,
                  longitudeDelta: 0.01,
                }
          }>
          {stores.map((s) => (
            <Marker
              key={s.id}
              coordinate={s.coordinate}
              pinColor={s.items.some((it: any) => it.available) ? 'green' : 'red'}
              onPress={() => openSheet(s)}
            />
          ))}
          {currentLocation && <Marker coordinate={currentLocation} pinColor="blue" />}
          <MapRegionHandler currentLocation={currentLocation} mapRef={mapRef} />
          <ReturnToLocationButton location={currentLocation} mapRef={mapRef} />
        </MapView>
      </View>

      {/* Filter Modal */}
      <Modal visible={filterOpen} animationType="slide" transparent>
        <View className={classNames.modalOverlay}>
          <View className={classNames.modalContent}>
            <Text className={classNames.modalTitle}>篩選</Text>
            <ScrollView>
              <Text className={classNames.sectionTitle}>折扣比例</Text>
              <View className={classNames.row}>
                {[10, 20, 30, 50].map((p) => (
                  <Pressable
                    key={p}
                    className={`${classNames.chip} ${selectedDiscount === p ? classNames.chipActive : ''}`}
                    onPress={() => setSelectedDiscount(selectedDiscount === p ? null : p)}>
                    <Text
                      className={
                        selectedDiscount === p ? classNames.chipTextActive : classNames.chipText
                      }>
                      {p}%
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text className={classNames.sectionTitle}>餐點類型</Text>
              <View className={classNames.rowWrap}>
                {foodTypes.map((t) => (
                  <Pressable
                    key={t}
                    onPress={() => toggleType(t)}
                    className={`${classNames.chip} ${selectedTypes.includes(t) ? classNames.chipActive : ''}`}>
                    <Text
                      className={
                        selectedTypes.includes(t) ? classNames.chipTextActive : classNames.chipText
                      }>
                      {t}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text className={classNames.sectionTitle}>距離</Text>
              <View className={classNames.row}>
                {[1, 3, 5, 10].map((d) => (
                  <Pressable
                    key={d}
                    className={`${classNames.chip} ${selectedDistance === d ? classNames.chipActive : ''}`}
                    onPress={() => setSelectedDistance(d)}>
                    <Text
                      className={
                        selectedDistance === d ? classNames.chipTextActive : classNames.chipText
                      }>
                      {d} km
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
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

      {/* Sign-out confirmation modal */}
      <Modal visible={signOutConfirmOpen} animationType="fade" transparent>
        <View className={classNames.confirmOverlay}>
          <View className={classNames.confirmBox}>
            <Text className={classNames.confirmTitle}>確定要登出嗎？</Text>
            <View className={classNames.confirmRow}>
              <TouchableOpacity
                className={classNames.confirmCancel}
                onPress={() => setSignOutConfirmOpen(false)}>
                <Text className={classNames.confirmCancelText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className={classNames.confirmOk}
                onPress={async () => {
                  setSignOutConfirmOpen(false);
                  try {
                    await signOut();
                  } catch (e) {
                    console.warn('Sign out failed', e);
                  }
                }}>
                <Text className={classNames.confirmOkText}>登出</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Bottom sheet for selected store */}
      {selectedStore && (
        <Animated.View
          className={classNames.sheetContainer}
          style={{ transform: [{ translateY: sheetTranslateY }] }}>
          <View className={classNames.sheetHeader}>
            <Text className={classNames.sheetTitle}>
              {selectedStore.name} | ⭐{selectedStore.rating} | 距離 {selectedStore.distanceMeters}m
            </Text>
            <TouchableOpacity onPress={closeSheet}>
              <MaterialIcons name="close" size={22} color="#333" />
            </TouchableOpacity>
          </View>
          <ScrollView className={classNames.sheetBody}>
            <Text className="mb-2 font-bold">剩餘餐點：</Text>
            {selectedStore.items.map((it: any) => (
              <View key={it.id} className={classNames.itemRow}>
                <Text className={classNames.itemName}>
                  {it.available ? '🍞' : '🔴'} {it.name}
                </Text>
                <View className="items-end">
                  <Text className={classNames.itemPrice}>NT${it.price}</Text>
                  <Text className={classNames.itemOriginal}>原價 NT${it.original}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
          <View className={classNames.sheetFooter}>
            <TouchableOpacity
              className={classNames.detailsBtn}
              onPress={() => {
                const first = selectedStore.items[0];
                if (first && typeof onViewProduct === 'function') {
                  onViewProduct(first.id);
                }
                closeSheet();
              }}>
              <Text className={classNames.detailsText}>查看詳情</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className={classNames.navigateBtn}
              onPress={() =>
                openNavigation(
                  selectedStore.coordinate.latitude,
                  selectedStore.coordinate.longitude
                )
              }>
              <Text className={classNames.navigateText}>開啟導航</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      )}
    </View>
  );
};
export default MapScreen;
