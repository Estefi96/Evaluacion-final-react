import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Image,
  TextInput,
} from 'react-native';
import { useEffect, useState } from 'react';
import { useFocusEffect, router } from 'expo-router';
import { useCallback } from 'react';
import { useTareas } from '../../context/TareasContext';

export default function TareasScreen() {
  const {
    tareas,
    loading,
    fetchTareas,
    eliminarTarea,
    completarTarea,
    actualizarTarea,
  } = useTareas();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchTareas();
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchTareas();
    }, [])
  );

  const handleEliminar = (id: string) => {
    Alert.alert(
      'Eliminar tarea',
      '¿Seguro que deseas eliminar esta tarea?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: () => eliminarTarea(id) },
      ]
    );
  };

  const handleEditStart = (item: any) => {
    if (item.completed) return;
    setEditingId(item.id);
    setEditTitle(item.titulo);
  };

  const handleEditCancel = () => {
    setEditingId(null);
    setEditTitle('');
  };

  const handleEditSave = async (id: string) => {
    if (!editTitle.trim()) {
      Alert.alert('Error', 'El titulo es obligatorio');
      return;
    }
    try {
      setSaving(true);
      await actualizarTarea(id, { titulo: editTitle.trim() });
      setEditingId(null);
      setEditTitle('');
    } catch (e: any) {
      Alert.alert('Error', e.message || 'No se pudo actualizar');
    } finally {
      setSaving(false);
    }
  };

  const renderItem = ({ item }: any) => (
    <View style={styles.item}>
      {editingId === item.id ? (
        <View>
          <TextInput
            value={editTitle}
            onChangeText={setEditTitle}
            style={[styles.input, item.completed && styles.tituloCompletado]}
            editable={!saving}
          />
          <View style={[styles.actions, { marginTop: 8 }]}>
            <TouchableOpacity onPress={() => handleEditSave(item.id)} disabled={saving}>
              <Text style={styles.completeText}>{saving ? 'Guardando...' : 'Guardar'}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleEditCancel} disabled={saving}>
              <Text style={styles.deleteText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <Text
          style={[
            styles.titulo,
            item.completed && styles.tituloCompletado,
          ]}
        >
          {item.titulo}
        </Text>
      )}

      {item.imagenUri ? (
        <Image
          source={{ uri: item.imagenUri }}
          style={styles.imagen}
          resizeMode="cover"
        />
      ) : null}

      <View style={styles.actions}>
        {!item.completed && editingId !== item.id && (
          <TouchableOpacity onPress={() => handleEditStart(item)}>
            <Text style={styles.editText}>Editar</Text>
          </TouchableOpacity>
        )}

        {!item.completed && (
          <TouchableOpacity onPress={() => completarTarea(item.id)}>
            <Text style={styles.completeText}>Completar</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity onPress={() => handleEliminar(item.id)}>
          <Text style={styles.deleteText}>Eliminar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1e90ff" />
        <Text style={styles.loadingText}>Cargando tareas...</Text>
      </View>
    );
  }

  if (!loading && tareas.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>No hay tareas aún</Text>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/crear-tarea')}
        >
          <Text style={styles.addText}>Crear tarea</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={tareas}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 80 }}
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/crear-tarea')}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b0b0b',
    padding: 16,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0b0b0b',
  },
  loadingText: {
    marginTop: 10,
    color: '#aaa',
  },
  emptyText: {
    color: '#aaa',
    fontSize: 16,
    marginBottom: 16,
  },
  item: {
    backgroundColor: '#121212',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  titulo: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  tituloCompletado: {
    textDecorationLine: 'line-through',
    color: '#777',
  },
  imagen: {
    width: '100%',
    height: 180,
    borderRadius: 10,
    marginTop: 10,
    backgroundColor: '#1c1c1c',
  },
  input: {
    backgroundColor: '#1c1c1c',
    color: '#fff',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#333',
  },
  actions: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 10,
  },
  editText: {
    color: '#ffd166',
    fontWeight: '600',
  },
  completeText: {
    color: '#4caf50',
    fontWeight: '600',
  },
  deleteText: {
    color: '#ff5c5c',
    fontWeight: '600',
  },
  addButton: {
    backgroundColor: '#1e90ff',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  addText: {
    color: '#fff',
    fontWeight: '700',
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: '#1e90ff',
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  fabText: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '700',
  },
});
