import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';

export default function Login() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 }}>
      <Text style={{ fontSize: 28 }}>Login</Text>
      <Pressable onPress={() => router.replace('/home')}>
        <Text>Login (go to Home)</Text>
      </Pressable>
      <Pressable onPress={() => router.push('/signup')}>
        <Text>Create account</Text>
      </Pressable>
    </View>
  );
}
