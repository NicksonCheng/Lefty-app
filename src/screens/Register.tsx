import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { useAuth } from '@/contexts/auth-context';

interface RegisterProps {
  onBackToLogin?: () => void;
}

const Register: React.FC<RegisterProps> = ({ onBackToLogin }) => {
  const { signUp, signInWithGoogle, signInWithApple, loading } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'user' | 'merchant'>('user');
  const [busy, setBusy] = useState(false);

  const handleRegister = async () => {
    setBusy(true);
    try {
      await signUp({ name, email, password, role });
    } catch (e: any) {
      console.warn('Register error', e?.message || e);
    } finally {
      setBusy(false);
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
});

export default Register;
