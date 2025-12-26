import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, TextInput, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTareas } from '../../context/TareasContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import * as ImagePicker from 'expo-image-picker';
import { uploadImage } from '../../services/images.service';

type SelectedImage = {
  uri: string;
  name: string;
  type: string;
};

const getMimeTypeFromName = (name: string) => {
  const ext = name.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'png':
      return 'image/png';
    case 'webp':
      return 'image/webp';
    case 'gif':
      return 'image/gif';
    case 'heic':
      return 'image/heic';
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    default:
      return 'image/jpeg';
  }
};

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
export default function DetalleTareaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { tareas } = useTareas();
  const { token } = useAuth();
  const router = useRouter();

  const tarea = tareas.find((t) => t.id === id);

  if (!tarea) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Tarea no encontrada</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>  
    <View style={styles.container}>
      <EditableDetalle tarea={tarea} token={token} router={router} />
    </View>
    </SafeAreaView>
  );
}

function EditableDetalle({ tarea, token, router }: any) {
  const { eliminarTarea, completarTarea, actualizarTarea } = useTareas();
  const [editing, setEditing] = React.useState(false);
  const [title, setTitle] = React.useState(tarea.titulo);
  const [imageUri, setImageUri] = React.useState<string | null>(tarea.imagenUri || null);
  const [imageUpload, setImageUpload] = React.useState<SelectedImage | null>(null);

  const pickImage = async () => {
    const p = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!p.granted) {
      Alert.alert('Permiso requerido');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      quality: 0.5,
      allowsEditing: true,
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
    });
    if (!res.canceled) {
      const asset = res.assets ? res.assets[0] : res;
      const fileSize = asset.fileSize;
      if (typeof fileSize === 'number' && fileSize > MAX_IMAGE_SIZE_BYTES) {
        Alert.alert('Imagen muy grande', 'La imagen supera el limite de 5MB. Selecciona otra o recortala.');
        return;
      }
      const name = asset.fileName || asset.uri.split('/').pop() || 'photo.jpg';
      const type = asset.mimeType || getMimeTypeFromName(name);
      setImageUri(asset.uri);
      setImageUpload({ uri: asset.uri, name, type });
    }
  };

  return (
    <View>
      {editing ? (
        <>
          <TextInput value={title} onChangeText={setTitle} style={styles.input} />
          {imageUri && <Image source={{ uri: imageUri }} style={styles.imagen} />}
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TouchableOpacity style={styles.actionButton} onPress={pickImage}><Text style={styles.actionText}>Cambiar imagen</Text></TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={async () => {
              try {
                let imagenParaEnviar = imageUri;
                if (imageUpload) {
                  if (!token) throw new Error('No hay token para subir imagen');
                  const uploaded = await uploadImage(token, imageUpload);
                  imagenParaEnviar = uploaded?.url || uploaded?.key || imagenParaEnviar;
                }

                await actualizarTarea(tarea.id, { titulo: title, imagenUri: imagenParaEnviar || undefined });
                setEditing(false);
              } catch (e:any){
                Alert.alert('Error', e.message || 'No se pudo actualizar');
              }
            }}><Text style={styles.actionText}>Guardar</Text></TouchableOpacity>
            <TouchableOpacity style={[styles.actionButton, { backgroundColor: '#ddd' }]} onPress={() => setEditing(false)}><Text>Cancelar</Text></TouchableOpacity>
          </View>
        </>
      ) : (
        <>
          <Text style={styles.titulo}>{tarea.titulo}</Text>
          {tarea.imagenUri && (
            <Image source={{ uri: tarea.imagenUri }} style={styles.imagen} />
          )}
          {tarea.ubicacion && (
            <Text style={styles.ubicacion}>
              Ubicación: {tarea.ubicacion.latitud.toFixed(5)}, {tarea.ubicacion.longitud.toFixed(5)}
            </Text>
          )}

          <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
            <TouchableOpacity style={styles.actionButton} onPress={() => setEditing(true)}><Text style={styles.actionText}>Editar</Text></TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={() => completarTarea(tarea.id)}><Text style={styles.actionText}>Completar</Text></TouchableOpacity>
            <TouchableOpacity style={[styles.actionButton, { backgroundColor: '#ff5c5c' }]} onPress={() => {
              Alert.alert('Eliminar', '¿Eliminar tarea?', [ { text: 'Cancelar', style: 'cancel' }, { text: 'Eliminar', style: 'destructive', onPress: async () => { await eliminarTarea(tarea.id); router.replace('/tareas'); } } ]);
            }}><Text style={{ color: '#fff' }}>Eliminar</Text></TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  container: {
    flex: 1,
    padding: 20,
    gap: 12,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  error: {
    fontSize: 16,
    color: 'red',
  },
  titulo: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  imagen: {
    width: '100%',
    height: 250,
    borderRadius: 8,
  },
  ubicacion: {
    fontSize: 14,
    color: '#555',
  },
  input: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  actionButton: {
    backgroundColor: '#1e90ff',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
  },
  actionText: {
    color: '#fff',
    fontWeight: '700',
  },
});
