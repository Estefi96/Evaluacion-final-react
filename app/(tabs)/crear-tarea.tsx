import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Image } from 'react-native';
import { useState } from 'react';
import { router } from 'expo-router';
import { useTareas } from '../../context/TareasContext';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useAuth } from '../../context/AuthContext';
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

export default function CrearTareaScreen() {
  const { agregarTarea, loading } = useTareas();
  const { token } = useAuth();

  const [titulo, setTitulo] = useState('');
  const [image, setImage] = useState<SelectedImage | null>(null);

  const guardarTarea = async () => {
    if (!titulo.trim()) {
      Alert.alert('Error', 'El título es obligatorio');
      return;
    }

    try {
      let imagenUriToSend: string | undefined = undefined;

      if (image) {
        if (!token) throw new Error('No hay token para subir imagen');
        const uploaded = await uploadImage(token, image);
        imagenUriToSend = uploaded?.url || uploaded?.key || image.uri;
      }

      let ubicacion;
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const loc = await Location.getCurrentPositionAsync({});
          ubicacion = { latitud: loc.coords.latitude, longitud: loc.coords.longitude };
        }
      } catch (_) {}

      await agregarTarea({
        titulo,
        imagenUri: imagenUriToSend,
        ubicacion: ubicacion || undefined,
      });

      setTitulo('');
      setImage(null);
      router.back(); 
    } catch (error: any) {
      Alert.alert('Error', error?.message || 'No se pudo guardar la tarea');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Nueva Tarea</Text>
        {image ? (
          <Image source={{ uri: image.uri }} style={{ width: '100%', height: 180, borderRadius: 10, marginBottom: 12 }} />
        ) : null}

        <TouchableOpacity
          style={[styles.button, { marginBottom: 12 }]}
          onPress={async () => {
            try {
              const p = await ImagePicker.requestMediaLibraryPermissionsAsync();
              if (p.granted === false) {
                Alert.alert('Permiso requerido', 'Se necesita permiso para acceder a las imagenes');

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
                setImage({ uri: asset.uri, name, type });
              }
            } catch (e) {
              console.log(e);
            }
          }}
        >
          <Text style={styles.buttonText}>Seleccionar imagen (opcional)</Text>
        </TouchableOpacity>

        <TextInput
          placeholder="Título"
          placeholderTextColor="#888"
          value={titulo}
          onChangeText={setTitulo}
          style={styles.input}
        />
        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={guardarTarea}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Guardando...' : 'Guardar'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b0b0b',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#121212',
    borderRadius: 16,
    padding: 24,
  },
  title: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 16,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#1c1c1c',
    color: '#fff',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
  },
  button: {
    backgroundColor: '#1e90ff',
    borderRadius: 12,
    paddingVertical: 14,
    marginTop: 8,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
});





