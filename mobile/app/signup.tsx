import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';

export default function Signup() {
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSignup = () => {
    if (!name.trim() || !username.trim() || !password) {
      setError('Please fill in all fields.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError('');
    router.replace('/home');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sign up</Text>

      <Text style={styles.label}>Name</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder="Enter your name"
      />

      <Text style={styles.label}>Username</Text>
      <TextInput
        style={styles.input}
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
        placeholder="Choose a username"
      />

      <Text style={styles.label}>Password</Text>
      <View style={styles.passwordRow}>
        <TextInput
          style={[styles.input, styles.passwordInput]}
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          placeholder="At least 6 characters"
        />
        <Pressable style={styles.showButton} onPress={() => setShowPassword(!showPassword)}>
          <Text style={styles.showText}>{showPassword ? 'Hide' : 'Show'}</Text>
        </Pressable>
      </View>

      {error !== '' && <Text style={styles.error}>⚠ {error}</Text>}

      <Pressable style={styles.button} onPress={handleSignup}>
        <Text style={styles.buttonText}>Sign up</Text>
      </Pressable>

      <Pressable style={styles.link} onPress={() => router.back()}>
        <Text style={styles.linkText}>Back to login</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#ffffff' },
  title: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 16 },
  label: { fontSize: 16, marginTop: 12, marginBottom: 4 },
  input: {
    borderWidth: 1, borderColor: '#888', borderRadius: 8,
    paddingHorizontal: 12, minHeight: 48, fontSize: 16,
  },
  passwordRow: { flexDirection: 'row', alignItems: 'center' },
  passwordInput: { flex: 1 },
  showButton: { minWidth: 64, minHeight: 48, justifyContent: 'center', alignItems: 'center' },
  showText: { color: '#1B5E20', fontSize: 16, fontWeight: '600' },
  error: { color: '#B00020', fontSize: 16, marginTop: 12 },
  button: {
    backgroundColor: '#1B5E20', minHeight: 48, borderRadius: 8,
    justifyContent: 'center', alignItems: 'center', marginTop: 20,
  },
  buttonText: { color: '#ffffff', fontSize: 18, fontWeight: '600' },
  link: { minHeight: 48, justifyContent: 'center', alignItems: 'center', marginTop: 8 },
  linkText: { color: '#1B5E20', fontSize: 16, textDecorationLine: 'underline' },
});