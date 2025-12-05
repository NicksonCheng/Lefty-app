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
  Modal,
  Image,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { merchantAPI } from '../api/merchant';
import { uploadImageToS3 } from '../services/s3.service';

interface SelectedImage {
  uri: string;
  type: string;
  name: string;
}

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

  const [selectedImage, setSelectedImage] = useState<SelectedImage | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState<'success' | 'error'>('success');
  const [modalMessage, setModalMessage] = useState('');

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

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      const asset = result.assets[0];
      const fileName = asset.fileName || `image-${Date.now()}.jpg`;
      setSelectedImage({
        uri: asset.uri,
        type: asset.type || 'image/jpeg',
        name: fileName,
      });
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
  };

  const handleModalConfirm = () => {
    setModalVisible(false);
    if (modalType === 'success' && onSuccess) {
      onSuccess();
    }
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

    if (!selectedImage && !formData.img_url && !product?.id) {
      setModalType('error');
      setModalMessage('請選擇商品圖片');
      setModalVisible(true);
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
        img_url: formData.img_url,
      };

      let response;
      if (product?.id) {
        // Update existing product
        console.log('Updating product:', productData);
        response = await merchantAPI.updateMealboxes({
          merchant_id: merchantId,
          products: [productData],
        });
      } else {
        // Create new product with image upload
        if (selectedImage) {
          try {
            console.log('Starting image upload to S3...');
            // Upload image directly to S3 from frontend
            const imageUrl = await uploadImageToS3(selectedImage, merchantId);
            console.log('Image uploaded successfully, URL:', imageUrl);
            productData.img_url = imageUrl;
          } catch (error: any) {
            console.error('Image upload error:', error);
            setIsSubmitting(false);
            setModalType('error');
            setModalMessage(`圖片上傳失敗：${error.message || '請重試'}`);
            setModalVisible(true);
            return;
          }
        }

        console.log('Creating product with data:', productData);
        response = await merchantAPI.createMealboxes({
          merchant_id: merchantId,
          products: [productData],
        });
      }

      console.log('Product operation response:', response);

      setModalType('success');
      setModalMessage(product?.id ? '商品更新成功' : '商品新增成功');
      setModalVisible(true);
      setIsSubmitting(false);
    } catch (error: any) {
      console.error('Submission error:', error);
      setIsSubmitting(false);
      setModalType('error');
      setModalMessage(error.response?.data?.message || error.message || '操作失敗，請重試');
      setModalVisible(true);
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
        {/* Image Section */}
        <View style={styles.imageSection}>
          <Text style={styles.label}>商品圖片</Text>
          {selectedImage ? (
            <View style={styles.imagePreviewContainer}>
              <Image source={{ uri: selectedImage.uri }} style={styles.imagePreview} />
              <TouchableOpacity style={styles.removeImageBtn} onPress={removeImage}>
                <MaterialIcons name="close" size={20} color="white" />
              </TouchableOpacity>
            </View>
          ) : formData.img_url ? (
            <View style={styles.imagePreviewContainer}>
              <Image source={{ uri: formData.img_url }} style={styles.imagePreview} />
            </View>
          ) : (
            <TouchableOpacity style={styles.imagePlaceholder} onPress={pickImage}>
              <MaterialIcons name="image" size={40} color="#999" />
              <Text style={styles.placeholderText}>點擊選擇圖片</Text>
            </TouchableOpacity>
          )}
          {!selectedImage && !formData.img_url && (
            <TouchableOpacity style={styles.pickButton} onPress={pickImage}>
              <MaterialIcons name="add-a-photo" size={20} color="white" />
              <Text style={styles.pickButtonText}>選擇圖片</Text>
            </TouchableOpacity>
          )}
        </View>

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

      {/* Success/Error Modal */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => !isSubmitting && setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View
              style={[
                styles.modalIconContainer,
                modalType === 'success' ? styles.successIconContainer : styles.errorIconContainer,
              ]}>
              <MaterialIcons
                name={modalType === 'success' ? 'check-circle' : 'error'}
                size={60}
                color="white"
              />
            </View>
            <Text style={styles.modalTitle}>{modalType === 'success' ? '成功' : '失敗'}</Text>
            <Text style={styles.modalMessage}>{modalMessage}</Text>
            <TouchableOpacity
              style={[
                styles.modalButton,
                modalType === 'success' ? styles.successButton : styles.errorButton,
              ]}
              onPress={handleModalConfirm}
              disabled={isSubmitting}>
              <Text style={styles.modalButtonText}>確認</Text>
            </TouchableOpacity>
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

  // Image styles
  imageSection: {
    marginBottom: 20,
  },
  imagePlaceholder: {
    borderWidth: 2,
    borderColor: '#ddd',
    borderStyle: 'dashed',
    borderRadius: 8,
    paddingVertical: 30,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fafafa',
  },
  placeholderText: {
    marginTop: 8,
    fontSize: 14,
    color: '#999',
  },
  imagePreviewContainer: {
    position: 'relative',
    marginBottom: 10,
  },
  imagePreview: {
    width: '100%',
    height: 200,
    borderRadius: 8,
  },
  removeImageBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 20,
    padding: 8,
  },
  pickButton: {
    backgroundColor: '#2196F3',
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  pickButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },

  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    width: '80%',
    maxWidth: 300,
  },
  modalIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  successIconContainer: {
    backgroundColor: '#4CAF50',
  },
  errorIconContainer: {
    backgroundColor: '#f44336',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
    color: '#333',
  },
  modalMessage: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  modalButton: {
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 8,
    minWidth: 100,
  },
  successButton: {
    backgroundColor: '#4CAF50',
  },
  errorButton: {
    backgroundColor: '#f44336',
  },
  modalButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default ProductForm;
