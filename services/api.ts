import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://todo-list.dobleb.cl';

export async function apiFetch(
  endpoint: string,
  options: RequestInit = {}
) {
  const token = await AsyncStorage.getItem('@auth_token');

  const headers: any = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  let data = null;

  try {
    data = await response.json();
  } catch (_) {}

  if (!response.ok) {
    let message = 'Error en la API';

    if (data) {
      if (typeof data === 'string') {
        message = data;
      } else {
        const rawMessage =
          (typeof data.message === 'string' && data.message) ||
          (typeof data.error === 'string' && data.error) ||
          data.message ||
          data.error ||
          data;

        try {
          message =
            typeof rawMessage === 'string'
              ? rawMessage
              : JSON.stringify(rawMessage);
        } catch (_) {
          message = String(rawMessage);
        }
      }
    }

    throw new Error(message || 'Error en la API');
  }

  return { data };
}
