import { useState } from 'react';
import { Text, TextInput, Pressable, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fakeUser } from '../../data/fakeData';

export default function Send() {
  const [username, setUsername] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');

  const handleSend = () => {
    const value = Number(amount);

    if (!username.trim() || !amount.trim()) {
      setError('Please enter a username and an amount.');
      return;
    }
    if (isNaN(value) || value <= 0) {
      setError('Amount must be a number greater than 0.');
      return;
    }
    if (value > fakeUser.balance) {
      setError('Not enough balance.');
      return;
    }
    if (username.trim().toLowerCase() === fakeUser.username) {
      setError('You cannot send money to yourself.');
      return;
    }

    setError('');
    Alert.alert('Success', `Sent Rs ${value.toFixed(2)} to @${username.trim()} (demo money).`);
    setUsername('');
    setAmount('');
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Send Money</Text>
      <Text style={styles.balanceText}>Your balance: Rs {fakeUser.balance.toFixed(2)}</Text>

      <Text style={styles.label}>Username</Text>
      <TextInput
        style={styles.input}
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
        placeholder="Who are you sending to?"
      />

      <Text style={styles.label}>Amount</Text>
      <TextInput
        style={styles.input}
        value={amount}
        onChangeText={setAmount}
        keyboardType="numeric"
        placeholder="0.00"
      />

      {error !== '' && <Text style={styles.error}>⚠ {error}</Text>}

      <Pressable style={styles.button} onPress={handleSend}>
        <Text style={styles.buttonText}>Send</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: '#ffffff' },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 8 },
  balanceText: { fontSize: 16, color: '#555555', marginBottom: 8 },
  label: { fontSize: 16, marginTop: 12, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: '#888888',
    borderRadius: 8,
    paddingHorizontal: 12,
    minHeight: 48,
    fontSize: 16,
  },
  error: { color: '#B00020', fontSize: 16, marginTop: 12 },
  button: {
    backgroundColor: '#1B5E20',
    minHeight: 56,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  buttonText: { color: '#ffffff', fontSize: 20, fontWeight: '600' },
});