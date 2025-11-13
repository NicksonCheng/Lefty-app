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
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../contexts/auth-context';

const foodTypes = ['全部', '飲料', '便當', '甜點', '麵食', '沙拉'];

type MapScreenProps = {
  onOpenSettings?: () => void;
};

const MapScreen: React.FC<MapScreenProps> = ({ onOpenSettings }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [signOutConfirmOpen, setSignOutConfirmOpen] = useState(false);
  const [selectedDiscount, setSelectedDiscount] = useState<number | null>(null); // percent
  const [selectedTypes, setSelectedTypes] = useState<string[]>(['全部']);
  const [selectedDistance, setSelectedDistance] = useState<number>(3); // km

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

      {/* Placeholder map content */}
      <View style={styles.content}>
        <Text style={styles.placeholder}>地圖內容（待實作）</Text>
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
  content: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  placeholder: { color: '#666' },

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
});

export default MapScreen;
