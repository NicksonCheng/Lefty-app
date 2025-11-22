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
import Register from './Register';

const Login: React.FC = () => {
  const { signIn, signInWithGoogle, signInWithApple, loading } = useAuth();
  const [email, setEmail] = useState('zz20102aa@gmail.com');
  const [password, setPassword] = useState('111111');
  const [busy, setBusy] = useState(false);
  const [isRegister, setIsRegister] = useState(false);

  const handleLogin = async () => {
    setBusy(true);
    try {
      await signIn(email, password);
    } catch (e: any) {
      console.warn('Login error', e?.message || e);
    } finally {
      setBusy(false);
    }
  };

  const handleRegisterSuccess = (role: 'user' | 'merchant') => {
    // After successful registration and auto-login, App.tsx will handle navigation
  };

  if (isRegister) {
    return (
      <Register
        onBackToLogin={() => setIsRegister(false)}
        onRegisterSuccess={handleRegisterSuccess}
      />
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>登入到 SaveEats</Text>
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

      <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={busy || loading}>
        {busy || loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>登入</Text>
        )}
      </TouchableOpacity>

      <Text style={styles.or}>或使用</Text>

      <View style={styles.socialRow}>
        <TouchableOpacity
          style={[styles.btnSocial, { backgroundColor: '#DB4437' }]}
          onPress={() => signInWithGoogle()}>
          <Text style={styles.buttonText}>Google</Text>
        </TouchableOpacity>

        {AppleAuthenticationAvailable() && (
          <TouchableOpacity
            style={[styles.btnSocial, { backgroundColor: '#000' }]}
            onPress={() => signInWithApple()}>
            <Text style={styles.buttonText}>Apple</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>還沒有帳戶？ </Text>
        <TouchableOpacity onPress={() => setIsRegister(true)}>
          <Text style={styles.linkText}>前往註冊</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

function AppleAuthenticationAvailable() {
  return true; // Apple auth is available on iOS
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: '600', marginBottom: 16, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 12, borderRadius: 8, marginBottom: 12 },
  button: { backgroundColor: '#0ea5a4', padding: 14, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '600' },
  or: { textAlign: 'center', marginVertical: 12, color: '#666' },
  socialRow: { flexDirection: 'row', justifyContent: 'space-between' },
  btnSocial: { flex: 1, padding: 12, borderRadius: 8, alignItems: 'center', marginHorizontal: 4 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 16 },
  footerText: { color: '#666' },
  linkText: { color: '#0ea5a4', fontWeight: '600' },
});

export default Login;
