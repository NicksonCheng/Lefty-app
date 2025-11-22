import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Modal,
} from 'react-native';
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
  const [role, setRole] = useState<'user' | 'merchant'>('user');
  const [busy, setBusy] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);

  const handleRegister = async () => {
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
        setShowErrorModal(true);
      }
    } catch {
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
    <View style={styles.container}>
      <View style={styles.header}>
        {onBackToLogin && (
          <TouchableOpacity onPress={onBackToLogin}>
            <Text style={styles.backButton}>← 返回</Text>
          </TouchableOpacity>
        )}
        <Text style={styles.title}>註冊 SaveEats</Text>
        <View style={{ width: 60 }} />
      </View>

      <TextInput value={name} onChangeText={setName} placeholder="姓名" style={styles.input} />
      <TextInput
        value={email}
        onChangeText={setEmail}
        placeholder="電子郵件"
        keyboardType="email-address"
        autoCapitalize="none"
        style={styles.input}
      />
      <TextInput
        value={password}
        onChangeText={setPassword}
        placeholder="密碼"
        secureTextEntry
        style={styles.input}
      />

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
        <TouchableOpacity
          onPress={() => setRole('user')}
          style={[styles.roleBtn, role === 'user' && styles.roleSelected]}>
          <Text>使用者</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setRole('merchant')}
          style={[styles.roleBtn, role === 'merchant' && styles.roleSelected]}>
          <Text>店家</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={busy || loading}>
        {busy || loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>註冊</Text>
        )}
      </TouchableOpacity>

      <Text style={styles.or}>或使用</Text>

      <View style={styles.socialRow}>
        <TouchableOpacity
          style={[styles.btnSocial, { backgroundColor: '#DB4437' }]}
          onPress={() => signInWithGoogle()}>
          <Text style={styles.buttonText}>Google</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.btnSocial, { backgroundColor: '#000' }]}
          onPress={() => signInWithApple()}>
          <Text style={styles.buttonText}>Apple</Text>
        </TouchableOpacity>
      </View>

      {/* Success Modal */}
      <Modal visible={showSuccessModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>註冊成功</Text>
            <Text style={styles.modalMessage}>您的帳號已成功建立</Text>
            <TouchableOpacity style={styles.modalButton} onPress={handleSuccessConfirm}>
              <Text style={styles.modalButtonText}>確定</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Error Modal */}
      <Modal visible={showErrorModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>註冊失敗</Text>
            <Text style={styles.modalMessage}>註冊時發生錯誤，請稍後再試</Text>
            <TouchableOpacity style={styles.modalButton} onPress={() => setShowErrorModal(false)}>
              <Text style={styles.modalButtonText}>確定</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  backButton: { color: '#0ea5a4', fontWeight: '600', fontSize: 14 },
  title: { fontSize: 22, fontWeight: '600', textAlign: 'center', flex: 1 },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 12, borderRadius: 8, marginBottom: 12 },
  button: { backgroundColor: '#0ea5a4', padding: 14, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '600' },
  or: { textAlign: 'center', marginVertical: 12, color: '#666' },
  socialRow: { flexDirection: 'row', justifyContent: 'space-between' },
  btnSocial: { flex: 1, padding: 12, borderRadius: 8, alignItems: 'center', marginHorizontal: 4 },
  roleBtn: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  roleSelected: { backgroundColor: '#e6fffa', borderColor: '#0ea5a4' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    width: '80%',
    maxWidth: 400,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 12,
    color: '#333',
  },
  modalMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  modalButton: {
    backgroundColor: '#0ea5a4',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 8,
    minWidth: 100,
    alignItems: 'center',
  },
  modalButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});

export default Register;
