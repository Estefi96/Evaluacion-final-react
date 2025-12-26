import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../lib/useTheme';
import { useAuth } from '../../context/AuthContext';

export default function HomeScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const { logout } = useAuth();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.title, { color: theme.text }]}>Bienvenido</Text>
      <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
        To Do List
      </Text>


      <TouchableOpacity
        style={[styles.logoutButton, { borderColor: theme.primary }]}
        onPress={() => {
          Alert.alert('Cerrar sesión', '¿Seguro que deseas cerrar sesión?', [
            { text: 'Cancelar', style: 'cancel' },
            { 
              text: 'Sí', 
              style: 'destructive', 
              onPress: async () => { 
                await logout();
                setTimeout(() => {
                  router.replace('/loggedout');
                }, 100);
              } 
            },
          ]);
        }}
      >
        <Text style={[styles.logoutText, { color: theme.primary }]}>Cerrar sesión</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 24,
  },
  trollButton: {
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 999,
    marginTop: 12,
  },
  trollText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  logoutButton: {
    marginTop: 16,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    borderWidth: 1,
  },
  logoutText: {
    fontWeight: '700',
  },
});