import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { API_URL } from '../config';
import { session, saveSession, clearSession, loadSession } from '../session';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  // On start-up: if a login was saved, check it with the server and go straight to Home.
  useEffect(() => {
    const restore = async () => {
      const found = await loadSession();
      if (found) {
        try {
          const res = await fetch(`${API_URL}/wallet`, {
            headers: { Authorization: `Bearer ${session.token}` },
          });
          if (res.ok) {
            router.replace('/home');
            return;
          }
          await clearSession(); // the server no longer accepts this token
        } catch (e) {
          // Server not reachable: stay on the login screen.
        }
      }
      setChecking(false);
    };
    restore();
  }, []);

  const handleLogin = async () => {
    if (!username.trim() || !password) {
      setError('⚠ Please enter your username and password.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError('⚠ ' + (data.message ?? 'Something went wrong.'));
        return;
      }

      await saveSession(data.token, data.user);
      router.replace('/home');
    } catch (e) {
      Alert.alert('Network error', 'Could not reach the server. Is it running?');
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <SafeAreaView style={[styles.container, { alignItems: 'center' }]}>
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Mini Digital Wallet</Text>

      <TextInput
        style={styles.input}
        placeholder="Username"
        autoCapitalize="none"
        value={username}
        onChangeText={setUsername}
      />

      <View style={styles.passwordRow}>
        <TextInput
          style={[styles.input, styles.passwordInput]}
          placeholder="Password"
          secureTextEntry={!showPassword}
          value={password}
          onChangeText={setPassword}
        />
        <Pressable style={styles.toggle} onPress={() => setShowPassword(!showPassword)}>
          <Text style={styles.linkText}>{showPassword ? 'Hide' : 'Show'}</Text>
        </Pressable>
      </View>

      {error !== '' && <Text style={styles.error}>{error}</Text>}

      <Pressable
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleLogin}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Log in</Text>
        )}
      </Pressable>

      <Pressable style={styles.link} onPress={() => router.push('/signup')}>
        <Text style={styles.linkText}>Create account</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: 'center', backgroundColor: '#fff' },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 24 },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  passwordRow: { flexDirection: 'row', alignItems: 'flex-start' },
  passwordInput: { flex: 1 },
  toggle: { height: 48, minWidth: 56, justifyContent: 'center', alignItems: 'center' },
  error: { color: '#c0392b', marginBottom: 12 },
  button: {
    height: 48,
    backgroundColor: '#2563eb',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  link: { height: 48, justifyContent: 'center', alignItems: 'center', marginTop: 8 },
  linkText: { color: '#2563eb', fontSize: 16 },
});