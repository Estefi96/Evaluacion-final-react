import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';

export default function LoggedOutScreen() {
  const router = useRouter();
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 16 }}>
        Sesión cerrada
      </Text>
      <Text style={{ fontSize: 16, marginBottom: 32 }}>
        Has cerrado sesión correctamente.
      </Text>
      <TouchableOpacity
        style={{ backgroundColor: '#007bff', padding: 14, borderRadius: 8 }}
        onPress={() => router.replace('/')}
      >
        <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>Ir al Login</Text>
      </TouchableOpacity>
    </View>
  );
}
