import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { router } from 'expo-router';

export default function RegisterScreen() {
  const { register } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async () => {
    if (!email || !password) {
      setError('Debes ingresar email y contrasena');
      return;
    }
    if (password.length < 6) {
      setError('La contrasena debe tener al menos 6 caracteres');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await register(email.trim(), password);
      router.replace('/(tabs)');
    } catch (e: any) {
      setError(e.message || 'Error al registrar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 24 }}>
      <Text style={{ fontSize: 28, fontWeight: '600', marginBottom: 24 }}>
        Registrar
      </Text>

      <Text style={{ marginBottom: 6 }}>Correo electrónico</Text>
      <TextInput
        placeholder="ej: usuario@ejemplo.com"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        style={{ borderWidth: 1, borderColor: '#333', borderRadius: 8, padding: 12, marginBottom: 16 }}
      />

      <Text style={{ marginBottom: 6 }}>Contraseña</Text>
      <TextInput
        placeholder="Contraseña"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        style={{ borderWidth: 1, borderColor: '#333', borderRadius: 8, padding: 12, marginBottom: 20 }}
      />

      {error && <Text style={{ color: 'red', marginBottom: 12 }}>{error}</Text>}

      <TouchableOpacity onPress={handleRegister} disabled={loading} style={{ backgroundColor: '#1e90ff', padding: 14, borderRadius: 10, alignItems: 'center' }}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontSize: 16 }}>Crear cuenta</Text>}
      </TouchableOpacity>
    </View>
  );
}


