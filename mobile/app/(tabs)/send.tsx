import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { API_URL } from '../../config';
import { session } from '../../session';

export default function Send() {
  const [toUsername, setToUsername] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    const value = Number(amount);

    if (!toUsername.trim() || !amount.trim()) {
      setError('⚠ Please enter a username and an amount.');
      return;
    }
    if (isNaN(value) || value <= 0) {
      setError('⚠ Amount must be a number greater than 0.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/transfers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.token}`,
        },
        body: JSON.stringify({
          toUsername: toUsername.trim().toLowerCase(),
          amount: value,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError('⚠ ' + (data.message ?? 'Transfer failed.'));
        return;
      }

      Alert.alert('Sent!', `Rs ${value.toFixed(2)} sent to @${toUsername.trim().toLowerCase()}`);
      setToUsername('');
      setAmount('');
    } catch (e) {
      Alert.alert('Network error', 'Could not reach the server. Is it running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Send Money</Text>

      <TextInput
        style={styles.input}
        placeholder="Recipient username"
        autoCapitalize="none"
        value={toUsername}
        onChangeText={setToUsername}
      />
      <TextInput
        style={styles.input}
        placeholder="Amount"
        keyboardType="decimal-pad"
        value={amount}
        onChangeText={setAmount}
      />

      {error !== '' && <Text style={styles.error}>{error}</Text>}

      <Pressable
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleSend}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Send</Text>
        )}
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: '#ffffff' },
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
});