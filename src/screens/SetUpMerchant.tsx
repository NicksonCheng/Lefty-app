import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Alert,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { Entypo } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { merchantAPI } from '../api/merchant';
import { useAuth } from '../contexts/auth-context';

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

const SetUpMerchant: React.FC<SetUpMerchantProps> = ({ onComplete }) => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Place[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [mapRegion, setMapRegion] = useState({
    latitude: 25.033,
    longitude: 121.5654,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });
  const [geocodingProvider, setGeocodingProvider] = useState<GeocodingProvider>('nominatim');
  const mapRef = useRef<MapView>(null);

  // Mapbox Geocoding API
  const MAPBOX_TOKEN =
    'pk.eyJ1IjoiaGVsbG9uaSIsImEiOiJja2p4N3ZxMTcwMXE1MnBxa2x3NGxxZDEwIn0.YxvtJtlExhPC0jJiiiXE5Q';

  // 取得目前位置
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.warn('定位權限被拒絕');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const userLocation = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
      setCurrentLocation(userLocation);
      setMapRegion({
        ...userLocation,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      });
    })();
  }, []);

  // 返回目前位置
  const returnToCurrentLocation = () => {
    if (currentLocation && mapRef.current) {
      mapRef.current.animateToRegion(
        {
          ...currentLocation,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        },
        1000
      );
    }
  };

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
              'User-Agent': 'SaveEats-App',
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
    setSelectedPlace({
      ...place,
      name: place.address,
    });
    setSearchResults([]);
    setSearchQuery(place.address);

    setMapRegion({
      latitude: place.lat,
      longitude: place.lng,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    });
  };

  const handleConfirm = async () => {
    if (!selectedPlace || !user?.id) return;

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

        // Then show alert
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
        <MapView
          ref={mapRef}
          style={styles.map}
          region={mapRegion}
          onRegionChangeComplete={setMapRegion}>
          {selectedPlace && (
            <Marker
              coordinate={{
                latitude: selectedPlace.lat,
                longitude: selectedPlace.lng,
              }}
              title={selectedPlace.name}
              description={selectedPlace.address}
            />
          )}
        </MapView>
        {currentLocation && (
          <TouchableOpacity style={styles.locationButton} onPress={returnToCurrentLocation}>
            <Entypo name="direction" size={24} color="#888" />
          </TouchableOpacity>
        )}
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
        onPress={handleConfirm}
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
  },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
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
    maxHeight: 200,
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
  },
  resultItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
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
    position: 'relative',
  },
  map: {
    flex: 1,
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

export default SetUpMerchant;
