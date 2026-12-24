import { View, Text, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { session, clearSession } from '../../session';

export default function Profile() {
  const user = session.user;

  const handleLogout = async () => {
    await clearSession(); // also removes the saved login from the phone
    router.replace('/');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.info}>
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.username}>@{user?.username}</Text>
      </View>

      <Pressable style={styles.button} onPress={handleLogout}>
        <Text style={styles.buttonText}>Logout</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: '#ffffff' },
  info: { alignItems: 'center', marginTop: 48, marginBottom: 48 },
  name: { fontSize: 28, fontWeight: 'bold' },
  username: { fontSize: 18, color: '#555555', marginTop: 4 },
  button: {
    borderWidth: 2,
    borderColor: '#B00020',
    minHeight: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: { color: '#B00020', fontSize: 18, fontWeight: '600' },
});