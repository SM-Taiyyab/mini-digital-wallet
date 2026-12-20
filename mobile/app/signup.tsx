import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';

export default function Signup() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 }}>
      <Text style={{ fontSize: 28 }}>Sign up</Text>
      <Pressable onPress={() => router.replace('/home')}>
        <Text>Sign up (go to Home)</Text>
      </Pressable>
    </View>
  );
}
