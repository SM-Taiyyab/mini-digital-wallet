import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';

export default function Profile() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 }}>
      <Text style={{ fontSize: 28 }}>Profile</Text>
      <Pressable onPress={() => router.replace('/')}>
        <Text>Logout</Text>
      </Pressable>
    </View>
  );
}
