import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Modal,
  SafeAreaView,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '@/contexts/auth-context';

interface RegisterProps {
  onBackToLogin?: () => void;
  onRegisterSuccess?: (role: 'user' | 'merchant') => void;
}

const Register: React.FC<RegisterProps> = ({ onBackToLogin, onRegisterSuccess }) => {
  const { signUp, signIn, signInWithGoogle, signInWithApple, loading } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<'user' | 'merchant'>('user');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const validateForm = () => {
    if (!name.trim()) {
      setErrorMessage('請輸入姓名');
      return false;
    }
    if (!email.trim()) {
      setErrorMessage('請輸入電子郵件');
      return false;
    }
    if (!password) {
      setErrorMessage('請輸入密碼');
      return false;
    }
    if (password !== confirmPassword) {
      setErrorMessage('密碼不相符');
      return false;
    }
    if (password.length < 6) {
      setErrorMessage('密碼至少需要 6 個字元');
      return false;
    }
    return true;
  };

  const handleRegister = async () => {
    if (!validateForm()) {
      setShowErrorModal(true);
      return;
    }

    setBusy(true);
    try {
      const result = await signUp({ name, email, password, role });
      if (result?.user_id) {
        // Registration successful, immediately sign in
        await signIn(email, password);
        // Show success modal
        setShowSuccessModal(true);
      } else {
        // No user_id returned, consider it a failure
        setErrorMessage('註冊失敗，請稍後再試');
        setShowErrorModal(true);
      }
    } catch (err: any) {
      setErrorMessage(err?.message || '註冊時發生錯誤');
      setShowErrorModal(true);
    } finally {
      setBusy(false);
    }
  };

  const handleSuccessConfirm = async () => {
    setShowSuccessModal(false);
    // User is already logged in, just call the success callback
    if (onRegisterSuccess) {
      onRegisterSuccess(role);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.headerContainer}>
            {onBackToLogin && (
              <TouchableOpacity onPress={onBackToLogin} style={styles.backButton}>
                <MaterialIcons name="arrow-back" size={24} color="#22c55e" />
              </TouchableOpacity>
            )}
            <Text style={styles.headerTitle}>建立帳號</Text>
            <View style={{ width: 40 }} />
          </View>

          {/* Top Gradient Section */}
          <LinearGradient
            colors={['#22c55e', '#84cc16']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.headerGradient}>
            <View style={styles.logoContainer}>
              <MaterialIcons name="person-add" size={50} color="#fff" />
            </View>
            <Text style={styles.appTitle}>友善餐盒</Text>
            <Text style={styles.appSubtitle}>加入我們的社群</Text>
          </LinearGradient>

          {/* Form Section */}
          <View style={styles.formSection}>
            {/* Role Selection */}
            <Text style={styles.sectionLabel}>你是？</Text>
            <View style={styles.roleContainer}>
              <TouchableOpacity
                onPress={() => setRole('user')}
                style={[styles.roleBtn, role === 'user' && styles.roleSelected]}>
                <MaterialIcons
                  name="person"
                  size={24}
                  color={role === 'user' ? '#fff' : '#22c55e'}
                />
                <Text
                  style={[
                    styles.roleBtnText,
                    role === 'user' && { color: '#fff' },
                  ]}>
                  一般使用者
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setRole('merchant')}
                style={[styles.roleBtn, role === 'merchant' && styles.roleSelected]}>
                <MaterialIcons
                  name="store"
                  size={24}
                  color={role === 'merchant' ? '#fff' : '#22c55e'}
                />
                <Text
                  style={[
                    styles.roleBtnText,
                    role === 'merchant' && { color: '#fff' },
                  ]}>
                  店家
                </Text>
              </TouchableOpacity>
            </View>

            {/* Name Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>姓名</Text>
              <View style={styles.inputWrapper}>
                <MaterialIcons
                  name="person"
                  size={20}
                  color="#22c55e"
                  style={styles.inputIcon}
                />
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="輸入你的姓名"
                  placeholderTextColor="#999"
                  style={styles.input}
                />
              </View>
            </View>

            {/* Email Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>電子郵件</Text>
              <View style={styles.inputWrapper}>
                <MaterialIcons
                  name="email"
                  size={20}
                  color="#22c55e"
                  style={styles.inputIcon}
                />
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="輸入電子郵件"
                  placeholderTextColor="#999"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={styles.input}
                />
              </View>
            </View>

            {/* Password Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>密碼</Text>
              <View style={styles.inputWrapper}>
                <MaterialIcons
                  name="lock"
                  size={20}
                  color="#22c55e"
                  style={styles.inputIcon}
                />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="輸入密碼"
                  placeholderTextColor="#999"
                  secureTextEntry={!showPassword}
                  style={[styles.input, { flex: 1 }]}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <MaterialIcons
                    name={showPassword ? 'visibility' : 'visibility-off'}
                    size={20}
                    color="#22c55e"
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Confirm Password Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>確認密碼</Text>
              <View style={styles.inputWrapper}>
                <MaterialIcons
                  name="lock-check"
                  size={20}
                  color="#22c55e"
                  style={styles.inputIcon}
                />
                <TextInput
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="確認密碼"
                  placeholderTextColor="#999"
                  secureTextEntry={!showConfirmPassword}
                  style={[styles.input, { flex: 1 }]}
                />
                <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                  <MaterialIcons
                    name={showConfirmPassword ? 'visibility' : 'visibility-off'}
                    size={20}
                    color="#22c55e"
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Register Button */}
            <TouchableOpacity
              style={[styles.registerButton, (busy || loading) && styles.registerButtonDisabled]}
              onPress={handleRegister}
              disabled={busy || loading}>
              {busy || loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <>
                  <Text style={styles.registerButtonText}>立即註冊</Text>
                  <MaterialIcons name="arrow-forward" size={20} color="#fff" />
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Divider */}
          <View style={styles.dividerContainer}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>或使用社群帳號註冊</Text>
            <View style={styles.divider} />
          </View>

          {/* Social Buttons */}
          <View style={styles.socialSection}>
            <TouchableOpacity
              style={styles.socialButton}
              onPress={() => signInWithGoogle()}
              disabled={loading}>
              <MaterialIcons name="g-translate" size={24} color="#DB4437" />
              <Text style={styles.socialButtonText}>Google</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.socialButton}
              onPress={() => signInWithApple()}
              disabled={loading}>
              <MaterialIcons name="apple" size={24} color="#000" />
              <Text style={styles.socialButtonText}>Apple</Text>
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>已有帳戶？</Text>
            <TouchableOpacity onPress={onBackToLogin}>
              <Text style={styles.signUpLink}>返回登入</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Success Modal */}
      <Modal visible={showSuccessModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalIconContainer}>
              <MaterialIcons name="check-circle" size={60} color="#22c55e" />
            </View>
            <Text style={styles.modalTitle}>註冊成功！</Text>
            <Text style={styles.modalMessage}>歡迎加入友善餐盒社群</Text>
            <TouchableOpacity style={styles.modalButton} onPress={handleSuccessConfirm}>
              <Text style={styles.modalButtonText}>開始使用</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Error Modal */}
      <Modal visible={showErrorModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={[styles.modalIconContainer, { backgroundColor: '#fee2e2' }]}>
              <MaterialIcons name="error" size={60} color="#ef4444" />
            </View>
            <Text style={[styles.modalTitle, { color: '#ef4444' }]}>發生錯誤</Text>
            <Text style={styles.modalMessage}>{errorMessage}</Text>
            <TouchableOpacity
              style={[styles.modalButton, { backgroundColor: '#ef4444' }]}
              onPress={() => setShowErrorModal(false)}>
              <Text style={styles.modalButtonText}>確定</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    flexGrow: 1,
  },

  // Header
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    flex: 1,
    textAlign: 'center',
  },

  // Top Gradient Section
  headerGradient: {
    paddingVertical: 30,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  logoContainer: {
    width: 70,
    height: 70,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  appTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  appSubtitle: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '500',
  },

  // Form Section
  formSection: {
    paddingHorizontal: 20,
    paddingVertical: 24,
  },

  // Role Selection
  sectionLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  roleContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  roleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#22c55e',
    borderRadius: 12,
    paddingVertical: 12,
    gap: 8,
  },
  roleSelected: {
    backgroundColor: '#22c55e',
  },
  roleBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#22c55e',
  },

  // Input
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: '#f9fafb',
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: '#333',
  },

  // Register Button
  registerButton: {
    backgroundColor: '#22c55e',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    marginVertical: 20,
    shadowColor: '#22c55e',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  registerButtonDisabled: {
    backgroundColor: '#ccc',
    shadowColor: '#ccc',
  },
  registerButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },

  // Divider
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginVertical: 20,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: '#e5e7eb',
  },
  dividerText: {
    marginHorizontal: 12,
    color: '#999',
    fontSize: 13,
    fontWeight: '500',
  },

  // Social Section
  socialSection: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  socialButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    paddingVertical: 12,
    backgroundColor: '#f9fafb',
    gap: 8,
  },
  socialButtonText: {
    fontWeight: '600',
    fontSize: 14,
    color: '#333',
  },

  // Footer
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 30,
  },
  footerText: {
    color: '#666',
    fontSize: 14,
  },
  signUpLink: {
    color: '#22c55e',
    fontWeight: '700',
    fontSize: 14,
    marginLeft: 4,
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: '85%',
    maxWidth: 340,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 10,
  },
  modalIconContainer: {
    width: 80,
    height: 80,
    backgroundColor: '#dcfce7',
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
    color: '#22c55e',
  },
  modalMessage: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 22,
  },
  modalButton: {
    backgroundColor: '#22c55e',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 10,
    minWidth: 140,
    alignItems: 'center',
    shadowColor: '#22c55e',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  modalButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
});

export default Register;
