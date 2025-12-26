import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { useTareas } from '../../context/TareasContext';

export default function MapaScreen() {
  const { tareas, loading, fetchTareas } = useTareas();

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

  const tareasConUbicacion = tareas
    .map((t) => {
      const lat = Number((t.ubicacion as any)?.latitud);
      const lng = Number((t.ubicacion as any)?.longitud);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
      return { ...t, ubicacion: { latitud: lat, longitud: lng } };
    })
    .filter(Boolean) as typeof tareas;

  if (tareasConUbicacion.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>No hay tareas con ubicacion para mostrar</Text>
      </View>
    );
  }

  const primeraUbicacion = tareasConUbicacion[0].ubicacion!;

  return (
    <View style={styles.container}>
      <MapView
        style={StyleSheet.absoluteFillObject}
        initialRegion={{
          latitude: primeraUbicacion.latitud,
          longitude: primeraUbicacion.longitud,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
      >
        {tareasConUbicacion.map((tarea) => {
          const u = tarea.ubicacion!;
          return (
            <Marker
              key={tarea.id}
              coordinate={{ latitude: u.latitud, longitude: u.longitud }}
              title={tarea.titulo}
              pinColor={tarea.completada ? 'green' : 'red'}
            />
          );
        })}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b0b0b',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0b0b0b',
  },
  emptyText: {
    color: '#aaa',
    fontSize: 16,
  },
});
