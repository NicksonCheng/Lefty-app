// src/screens/MerchantDashboard.tsx
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  RefreshControl,
  Image,
  Modal,
} from 'react-native';
import { merchantAPI } from '../api/merchant';
import { useAuth } from '../contexts/auth-context';
import { Entypo, MaterialIcons } from '@expo/vector-icons';

interface Mealbox {
  id: number;
  merchant_id: number;
  name: string;
  description: string;
  original_price: number;
  discount_price: number;
  quantity: number;
  pickup_time_start: string;
  pickup_time_end: string;
  img_url: string | null;
  is_active: number;
  created_at: string;
  updated_at: string;
}

interface MerchantDashboardProps {
  merchantId: number;
  onAddProduct?: () => void;
  onEditProduct?: (product: Mealbox) => void;
}

const MerchantDashboard: React.FC<MerchantDashboardProps> = ({
  merchantId,
  onAddProduct,
  onEditProduct,
}) => {
  const { signOut } = useAuth();
  const [mealboxes, setMealboxes] = useState<Mealbox[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const fetchMealboxes = useCallback(async () => {
    try {
      const response = await merchantAPI.getMealboxes(merchantId);
      if (response.data?.success) {
        setMealboxes(response.data.data);
      }
    } catch (error: any) {
      console.error('Fetch mealboxes error:', error);
      Alert.alert('錯誤', '無法載入商品列表');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [merchantId]);

  useEffect(() => {
    fetchMealboxes();
  }, [fetchMealboxes]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchMealboxes();
  };

  const getDiscountPercentage = (original: number, discount: number) => {
    return Math.round(((original - discount) / original) * 100);
  };

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Logout error:', error);
      Alert.alert('錯誤', '登出失敗');
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0ea5a4" />
        <Text style={styles.loadingText}>載入中...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>商品管理</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.addButton} onPress={onAddProduct}>
            <Entypo name="plus" size={24} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.logoutButton} onPress={() => setShowLogoutConfirm(true)}>
            <MaterialIcons name="logout" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{mealboxes.length}</Text>
          <Text style={styles.statLabel}>總商品數</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{mealboxes.filter((m) => m.is_active === 1).length}</Text>
          <Text style={styles.statLabel}>上架中</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{mealboxes.filter((m) => m.quantity > 0).length}</Text>
          <Text style={styles.statLabel}>有庫存</Text>
        </View>
      </View>

      {/* Product List */}
      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />}>
        {mealboxes.length === 0 ? (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="inventory-2" size={64} color="#ccc" />
            <Text style={styles.emptyText}>還沒有商品</Text>
            <Text style={styles.emptySubText}>點擊右上角 + 新增商品</Text>
          </View>
        ) : (
          mealboxes.map((mealbox) => (
            <TouchableOpacity
              key={mealbox.id}
              style={styles.productCard}
              onPress={() => onEditProduct?.(mealbox)}>
              {/* Product Image */}
              <View style={styles.productImageContainer}>
                {mealbox.img_url ? (
                  <Image source={{ uri: mealbox.img_url }} style={styles.productImage} />
                ) : (
                  <View style={styles.productImagePlaceholder}>
                    <MaterialIcons name="fastfood" size={40} color="#ccc" />
                  </View>
                )}
                {mealbox.is_active === 0 && (
                  <View style={styles.inactiveBadge}>
                    <Text style={styles.inactiveBadgeText}>下架</Text>
                  </View>
                )}
              </View>

              {/* Product Info */}
              <View style={styles.productInfo}>
                <Text style={styles.productName} numberOfLines={2}>
                  {mealbox.name}
                </Text>
                <Text style={styles.productDescription} numberOfLines={2}>
                  {mealbox.description}
                </Text>

                {/* Price */}
                <View style={styles.priceContainer}>
                  <Text style={styles.discountPrice}>NT${mealbox.discount_price}</Text>
                  <Text style={styles.originalPrice}>NT${mealbox.original_price}</Text>
                  <View style={styles.discountBadge}>
                    <Text style={styles.discountBadgeText}>
                      {getDiscountPercentage(mealbox.original_price, mealbox.discount_price)}% OFF
                    </Text>
                  </View>
                </View>

                {/* Quantity & Pickup Time */}
                <View style={styles.metaContainer}>
                  <View style={styles.metaItem}>
                    <MaterialIcons name="inventory" size={16} color="#666" />
                    <Text style={styles.metaText}>庫存: {mealbox.quantity}</Text>
                  </View>
                  <View style={styles.metaItem}>
                    <MaterialIcons name="access-time" size={16} color="#666" />
                    <Text style={styles.metaText}>
                      {mealbox.pickup_time_start} - {mealbox.pickup_time_end}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Edit Icon */}
              <View style={styles.editIconContainer}>
                <MaterialIcons name="edit" size={20} color="#0ea5a4" />
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Logout Confirmation Modal */}
      <Modal transparent visible={showLogoutConfirm} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.confirmBox}>
            <Text style={styles.confirmTitle}>確定要登出嗎？</Text>
            <View style={styles.confirmRow}>
              <TouchableOpacity
                style={styles.confirmCancel}
                onPress={() => setShowLogoutConfirm(false)}>
                <Text style={styles.confirmCancelText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmOk}
                onPress={() => {
                  setShowLogoutConfirm(false);
                  handleLogout();
                }}>
                <Text style={styles.confirmOkText}>確定</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#0ea5a4',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#fff',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoutButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: '#0ea5a4',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
  scrollView: {
    flex: 1,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    marginTop: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#999',
    marginTop: 16,
  },
  emptySubText: {
    fontSize: 14,
    color: '#ccc',
    marginTop: 8,
  },
  productCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  productImageContainer: {
    position: 'relative',
  },
  productImage: {
    width: 100,
    height: 100,
    borderRadius: 8,
  },
  productImagePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  inactiveBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  inactiveBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  productInfo: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'space-between',
  },
  productName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  productDescription: {
    fontSize: 13,
    color: '#666',
    marginBottom: 8,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  discountPrice: {
    fontSize: 20,
    fontWeight: '700',
    color: '#e74c3c',
    marginRight: 8,
  },
  originalPrice: {
    fontSize: 14,
    color: '#999',
    textDecorationLine: 'line-through',
    marginRight: 8,
  },
  discountBadge: {
    backgroundColor: '#e74c3c',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  discountBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  metaContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: '#666',
  },
  editIconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  confirmBox: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 320,
  },
  confirmTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 24,
  },
  confirmRow: {
    flexDirection: 'row',
    gap: 12,
  },
  confirmCancel: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
  },
  confirmCancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  confirmOk: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#FF6B6B',
    alignItems: 'center',
  },
  confirmOkText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});

export default MerchantDashboard;
