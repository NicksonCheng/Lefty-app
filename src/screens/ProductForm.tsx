// src/screens/ProductForm.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { merchantAPI } from '../api/merchant';

interface Product {
  id?: number;
  name: string;
  description: string;
  original_price: string;
  discount_price: string;
  quantity: string;
  pickup_time_start: string;
  pickup_time_end: string;
  img_url: string;
}

interface ProductFormProps {
  merchantId: number;
  product?: any; // existing product for edit mode
  onSuccess?: () => void;
  onCancel?: () => void;
}

const ProductForm: React.FC<ProductFormProps> = ({ merchantId, product, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState<Product>({
    name: '',
    description: '',
    original_price: '',
    discount_price: '',
    quantity: '',
    pickup_time_start: '',
    pickup_time_end: '',
    img_url: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (product) {
      setFormData({
        id: product.id,
        name: product.name || '',
        description: product.description || '',
        original_price: product.original_price?.toString() || '',
        discount_price: product.discount_price?.toString() || '',
        quantity: product.quantity?.toString() || '',
        pickup_time_start: product.pickup_time_start || '',
        pickup_time_end: product.pickup_time_end || '',
        img_url: product.img_url || '',
      });
    }
  }, [product]);

  const handleChange = (field: keyof Product, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      Alert.alert('錯誤', '請輸入商品名稱');
      return false;
    }
    if (!formData.description.trim()) {
      Alert.alert('錯誤', '請輸入商品描述');
      return false;
    }
    if (!formData.original_price || parseFloat(formData.original_price) <= 0) {
      Alert.alert('錯誤', '請輸入有效的原價');
      return false;
    }
    if (!formData.discount_price || parseFloat(formData.discount_price) <= 0) {
      Alert.alert('錯誤', '請輸入有效的折扣價');
      return false;
    }
    if (parseFloat(formData.discount_price) >= parseFloat(formData.original_price)) {
      Alert.alert('錯誤', '折扣價必須小於原價');
      return false;
    }
    if (!formData.quantity || parseInt(formData.quantity) < 0) {
      Alert.alert('錯誤', '請輸入有效的數量');
      return false;
    }
    if (!formData.pickup_time_start.trim()) {
      Alert.alert('錯誤', '請輸入取貨開始時間');
      return false;
    }
    if (!formData.pickup_time_end.trim()) {
      Alert.alert('錯誤', '請輸入取貨結束時間');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const productData = {
        ...(formData.id && { product_id: formData.id }),
        name: formData.name,
        description: formData.description,
        original_price: parseFloat(formData.original_price),
        discount_price: parseFloat(formData.discount_price),
        quantity: parseInt(formData.quantity),
        pickup_time_start: formData.pickup_time_start,
        pickup_time_end: formData.pickup_time_end,
        img_url: formData.img_url || null,
      };

      let response;
      if (product?.id) {
        // Update existing product
        response = await merchantAPI.updateMealboxes({
          merchant_id: merchantId,
          products: [productData],
        });
      } else {
        // Create new product
        response = await merchantAPI.createMealboxes({
          merchant_id: merchantId,
          products: [productData],
        });
      }

      if (response.data?.success) {
        Alert.alert('成功', product?.id ? '商品已更新' : '商品已新增', [
          {
            text: '確定',
            onPress: () => onSuccess?.(),
          },
        ]);
      } else {
        Alert.alert('錯誤', response.data?.message || '操作失敗');
      }
    } catch (error: any) {
      console.error('Submit product error:', error);
      const errorMsg = error.response?.data?.message || '操作失敗，請稍後再試';
      Alert.alert('錯誤', errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onCancel} style={styles.backButton}>
          <MaterialIcons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{product?.id ? '編輯商品' : '新增商品'}</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Name */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>
            商品名稱 <Text style={styles.required}>*</Text>
          </Text>
          <TextInput
            style={styles.input}
            value={formData.name}
            onChangeText={(value) => handleChange('name', value)}
            placeholder="例：綜合便當"
            placeholderTextColor="#999"
          />
        </View>

        {/* Description */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>
            商品描述 <Text style={styles.required}>*</Text>
          </Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={formData.description}
            onChangeText={(value) => handleChange('description', value)}
            placeholder="例：包含主菜、配菜、白飯"
            placeholderTextColor="#999"
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Prices */}
        <View style={styles.row}>
          <View style={[styles.formGroup, styles.halfWidth]}>
            <Text style={styles.label}>
              原價 <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              value={formData.original_price}
              onChangeText={(value) => handleChange('original_price', value)}
              placeholder="100"
              placeholderTextColor="#999"
              keyboardType="numeric"
            />
          </View>

          <View style={[styles.formGroup, styles.halfWidth]}>
            <Text style={styles.label}>
              折扣價 <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              value={formData.discount_price}
              onChangeText={(value) => handleChange('discount_price', value)}
              placeholder="50"
              placeholderTextColor="#999"
              keyboardType="numeric"
            />
          </View>
        </View>

        {/* Quantity */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>
            數量 <Text style={styles.required}>*</Text>
          </Text>
          <TextInput
            style={styles.input}
            value={formData.quantity}
            onChangeText={(value) => handleChange('quantity', value)}
            placeholder="10"
            placeholderTextColor="#999"
            keyboardType="numeric"
          />
        </View>

        {/* Pickup Time */}
        <View style={styles.row}>
          <View style={[styles.formGroup, styles.halfWidth]}>
            <Text style={styles.label}>
              取貨開始時間 <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              value={formData.pickup_time_start}
              onChangeText={(value) => handleChange('pickup_time_start', value)}
              placeholder="17:00"
              placeholderTextColor="#999"
            />
          </View>

          <View style={[styles.formGroup, styles.halfWidth]}>
            <Text style={styles.label}>
              取貨結束時間 <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              value={formData.pickup_time_end}
              onChangeText={(value) => handleChange('pickup_time_end', value)}
              placeholder="20:00"
              placeholderTextColor="#999"
            />
          </View>
        </View>

        {/* Image URL */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>圖片網址</Text>
          <TextInput
            style={styles.input}
            value={formData.img_url}
            onChangeText={(value) => handleChange('img_url', value)}
            placeholder="https://example.com/image.jpg"
            placeholderTextColor="#999"
          />
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={isSubmitting}>
          {isSubmitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitButtonText}>{product?.id ? '更新商品' : '新增商品'}</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#0ea5a4',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
  },
  placeholder: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  required: {
    color: '#e74c3c',
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  textArea: {
    height: 100,
    paddingTop: 12,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfWidth: {
    flex: 1,
  },
  submitButton: {
    backgroundColor: '#0ea5a4',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 40,
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});

export default ProductForm;
