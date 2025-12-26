import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme, KeyboardAvoidingView, Keyboard, Platform, View, TouchableOpacity } from 'react-native';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { TareasProvider } from '../context/TareasContext';

export default function RootLayout() {
  const scheme = useColorScheme();

  return (
    <AuthProvider>
      <TareasProvider>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={{ flex: 1 }}>
            <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
            <AppRoutes />
          </View>
        </KeyboardAvoidingView>
      </TareasProvider>
    </AuthProvider>
  );
}

function AppRoutes() {
  const { token } = useAuth();

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {token ? <Stack.Screen name="(tabs)" /> : null}
      {token ? <Stack.Screen name="detalle-tarea/[id]" /> : null}
      <Stack.Screen name="loggedout" />
      {!token ? <Stack.Screen name="index" /> : null}
      {!token ? <Stack.Screen name="register" /> : null}
    </Stack>
  );
}

