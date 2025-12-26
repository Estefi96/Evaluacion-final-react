import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { useTareas } from '../../context/TareasContext';

export default function MapaScreen() {
  const { loading, fetchTareas } = useTareas();

  useFocusEffect(
    useCallback(() => {
      fetchTareas();
    }, [])
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1e90ff" />
        <Text style={styles.emptyText}>Cargando tareas...</Text>
      </View>
    );
  }

  return (
    <View style={styles.center}>
      <Text style={styles.emptyText}>El mapa no est� disponible en la versi�n web.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0b0b0b',
  },
  emptyText: {
    color: '#aaa',
    fontSize: 16,
    textAlign: 'center',
    paddingHorizontal: 16,
  },
});
