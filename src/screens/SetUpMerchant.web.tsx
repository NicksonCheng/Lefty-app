// src/screens/SetUpMerchant.web.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  Platform,
  StyleSheet,
  Alert,
} from 'react-native';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import { Entypo } from '@expo/vector-icons';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { merchantAPI } from '../api/merchant';
import { useAuth } from '../contexts/auth-context';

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

interface Place {
  name: string;
  address: string;
  phone?: string;
  lat: number;
  lng: number;
}

interface SetUpMerchantProps {
  onComplete?: (merchantId: number) => void;
}

type GeocodingProvider = 'nominatim' | 'mapbox';

// 內部組件：飛到指定位置
function FlyToLocation({ location }: { location: { lat: number; lng: number } | null }) {
  const map = useMap();
  useEffect(() => {
    if (location && map) {
      map.flyTo([location.lat, location.lng], 16, { duration: 1.5 });
    }
  }, [location, map]);
  return null;
}

// 返回目前位置按鈕
function ReturnToLocationButton({ location }: { location: { lat: number; lng: number } | null }) {
  const map = useMap();
  if (!location) return null;

  return (
    <TouchableOpacity
      style={styles.locationButton}
      onPress={() => map.flyTo([location.lat, location.lng], 16, { duration: 1.5 })}>
      <Entypo name="direction" size={24} color="#888" />
    </TouchableOpacity>
  );
}

const SetUpMerchantWeb: React.FC<SetUpMerchantProps> = ({ onComplete }) => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Place[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [mapCenter, setMapCenter] = useState({ lat: 25.033, lng: 121.5654 });
  const [geocodingProvider, setGeocodingProvider] = useState<GeocodingProvider>('nominatim');

  // Mapbox Geocoding API
  const MAPBOX_TOKEN =
    'pk.eyJ1IjoiaGVsbG9uaSIsImEiOiJja2p4N3ZxMTcwMXE1MnBxa2x3NGxxZDEwIn0.YxvtJtlExhPC0jJiiiXE5Q';

  // 取得目前位置
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const userLocation = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          };
          setCurrentLocation(userLocation);
          setMapCenter(userLocation);
        },
        (err) => console.warn('定位失敗', err),
        { enableHighAccuracy: true }
      );
    }
  }, []);

  const searchPlaces = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      let places: Place[] = [];

      if (geocodingProvider === 'nominatim') {
        // Using Nominatim (OpenStreetMap) - FREE
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&countrycodes=TW&limit=10&addressdetails=1`,
          {
            headers: {
              'User-Agent': 'SaveEats-App', // Nominatim requires a User-Agent
            },
          }
        );
        const data = await response.json();
        if (data && data.length > 0) {
          places = data.map((item: any) => ({
            name: item.display_name.split(',')[0] || item.display_name,
            address: item.display_name,
            phone: '',
            lat: parseFloat(item.lat),
            lng: parseFloat(item.lon),
          }));
        }
      } else {
        // Using Mapbox
        const response = await fetch(
          `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${MAPBOX_TOKEN}&country=TW&limit=10&language=zh-TW`
        );
        const data = await response.json();

        if (data.features && data.features.length > 0) {
          places = data.features.map((feature: any) => ({
            name: feature.text || feature.place_name,
            address: feature.place_name,
            phone: feature.properties?.phone || feature.properties?.tel || '',
            lat: feature.geometry.coordinates[1],
            lng: feature.geometry.coordinates[0],
          }));
        }
      }

      setSearchResults(places);
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectPlace = (place: Place) => {
    const updatedPlace = {
      ...place,
      name: place.address,
    };
    setSelectedPlace(updatedPlace);
    setSearchResults([]);
    setSearchQuery(place.address);
    setMapCenter({ lat: place.lat, lng: place.lng });
  };

  const handleConfirm = async () => {
    if (!selectedPlace || !user?.id) {
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await merchantAPI.setupMerchant({
        user_id: user.id,
        store_name: selectedPlace.name,
        address: selectedPlace.address,
        phone: selectedPlace.phone || '',
        lat: selectedPlace.lat,
        lng: selectedPlace.lng,
      });

      if (response.data?.success) {
        const merchantId = response.data.merchant_id;

        // Call onComplete first
        if (onComplete && merchantId) {
          onComplete(merchantId);
        }

        // Then show alert (web alert might not block)
        Alert.alert('成功', '商家設定完成！');
      } else {
        Alert.alert('錯誤', response.data?.message || '設定失敗，請稍後再試');
      }
    } catch (error: any) {
      console.error('Setup merchant error:', error);
      const errorMsg = error.response?.data?.message || '設定失敗，請稍後再試';
      Alert.alert('錯誤', errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>設定商家位置</Text>
      </View>

      {/* Search Input */}
      <View style={styles.searchContainer}>
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="輸入完整地址"
          style={styles.searchInput}
          onSubmitEditing={() => searchPlaces(searchQuery)}
        />
        <TouchableOpacity
          style={styles.searchButton}
          onPress={() => searchPlaces(searchQuery)}
          disabled={isSearching}>
          {isSearching ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.searchButtonText}>搜尋</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Provider Toggle */}
      <View style={styles.providerContainer}>
        <Text style={styles.providerLabel}>地理編碼服務：</Text>
        <TouchableOpacity
          style={[
            styles.providerButton,
            geocodingProvider === 'nominatim' && styles.providerButtonActive,
          ]}
          onPress={() => setGeocodingProvider('nominatim')}>
          <Text
            style={[
              styles.providerButtonText,
              geocodingProvider === 'nominatim' && styles.providerButtonTextActive,
            ]}>
            Nominatim (免費)
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.providerButton,
            geocodingProvider === 'mapbox' && styles.providerButtonActive,
          ]}
          onPress={() => setGeocodingProvider('mapbox')}>
          <Text
            style={[
              styles.providerButtonText,
              geocodingProvider === 'mapbox' && styles.providerButtonTextActive,
            ]}>
            Mapbox
          </Text>
        </TouchableOpacity>
      </View>

      {/* Search Results Dropdown */}
      {searchResults.length > 0 && (
        <View style={styles.resultsContainer}>
          <FlatList
            data={searchResults}
            keyExtractor={(item, index) => `${item.lat}-${item.lng}-${index}`}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.resultItem} onPress={() => handleSelectPlace(item)}>
                <Text style={styles.resultAddress}>{item.address}</Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}

      {/* Map View */}
      <View style={styles.mapContainer}>
        <MapContainer
          center={[mapCenter.lat, mapCenter.lng]}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={true}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FlyToLocation
            location={selectedPlace ? { lat: selectedPlace.lat, lng: selectedPlace.lng } : null}
          />
          <ReturnToLocationButton location={currentLocation} />
          {selectedPlace && <Marker position={[selectedPlace.lat, selectedPlace.lng]} />}
        </MapContainer>
      </View>

      {/* Selected Place Info */}
      {selectedPlace && (
        <View style={styles.selectedInfo}>
          <Text style={styles.selectedTitle}>已選擇:</Text>
          <Text style={styles.selectedName}>{selectedPlace.name}</Text>
          <Text style={styles.selectedAddress}>{selectedPlace.address}</Text>
          {selectedPlace.phone && (
            <Text style={styles.selectedPhone}>電話: {selectedPlace.phone}</Text>
          )}
        </View>
      )}

      {/* Confirm Button */}
      <TouchableOpacity
        style={[
          styles.confirmButton,
          (!selectedPlace || isSubmitting) && styles.confirmButtonDisabled,
        ]}
        onPress={() => {
          handleConfirm();
        }}
        disabled={!selectedPlace || isSubmitting}>
        {isSubmitting ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.confirmButtonText}>確認位置</Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#0ea5a4',
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
  },
  searchContainer: {
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    zIndex: 10,
  },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
    backgroundColor: '#fff',
    marginRight: 8,
  },
  searchButton: {
    backgroundColor: '#0ea5a4',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  searchingIndicator: {
    marginLeft: 8,
  },
  providerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 8,
    backgroundColor: '#fff',
    zIndex: 5,
  },
  providerLabel: {
    fontSize: 14,
    color: '#666',
    marginRight: 8,
  },
  providerButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ddd',
    marginRight: 8,
  },
  providerButtonActive: {
    backgroundColor: '#0ea5a4',
    borderColor: '#0ea5a4',
  },
  providerButtonText: {
    fontSize: 12,
    color: '#666',
  },
  providerButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  resultsContainer: {
    maxHeight: 250,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    marginHorizontal: 16,
    borderRadius: 8,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    zIndex: 20,
    position: 'absolute',
    top: 130,
    left: 0,
    right: 0,
  },
  resultItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    backgroundColor: '#fff',
  },
  resultName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  resultAddress: {
    fontSize: 14,
    color: '#666',
  },
  mapContainer: {
    flex: 1,
    margin: 16,
    borderRadius: 8,
    overflow: 'hidden',
    minHeight: 300,
    position: 'relative',
  },
  locationButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    zIndex: 1000,
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  selectedInfo: {
    padding: 16,
    backgroundColor: '#f9f9f9',
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },
  selectedTitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  selectedName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  selectedAddress: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  selectedPhone: {
    fontSize: 14,
    color: '#666',
  },
  confirmButton: {
    backgroundColor: '#0ea5a4',
    padding: 16,
    margin: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  confirmButtonDisabled: {
    backgroundColor: '#ccc',
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});

export default SetUpMerchantWeb;
