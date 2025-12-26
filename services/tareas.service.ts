import { apiFetch } from './api';

export const obtenerTareas = async (token: string) => {
  const response = await apiFetch('/todos', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const items = response.data?.data || [];

  const mapped = items.map((it: any) => ({
    id: it.id || it._id || String(it.userId || Math.random()),
    userId: it.userId,
    titulo: it.title || '',
    completada: !!it.completed,
    completed: !!it.completed,
    ubicacion: it.location
      ? { latitud: it.location.latitude, longitud: it.location.longitude }
      : undefined,
    imagenUri: it.photoUri || undefined,
  }));

  return { data: mapped };
};

export const crearTarea = async (
  token: string,
  data: {
    titulo: string;
    imagenUri?: string;
    ubicacion?: { latitud: number; longitud: number };
  }
) => {
  const payload: any = {
    title: data.titulo,
  };

  if (data.imagenUri) payload.photoUri = data.imagenUri;
  if (data.ubicacion)
    payload.location = {
      latitude: data.ubicacion.latitud,
      longitude: data.ubicacion.longitud,
    };

  const response = await apiFetch('/todos', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return response;
};

export const eliminarTarea = async (token: string, id: string) => {
  return apiFetch(`/todos/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const completarTarea = async (
  token: string,
  id: string,
  completed?: boolean
) => {
  const body = typeof completed === 'boolean' ? JSON.stringify({ completed }) : undefined;

  return apiFetch(`/todos/${id}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    ...(body ? { body } : {}),
  });
};

export const obtenerTarea = async (token: string, id: string) => {
  const response = await apiFetch(`/todos/${id}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const it = response.data?.data;
  if (!it) throw new Error('Tarea no encontrada');

  const mapped = {
    id: it.id || it._id,
    userId: it.userId,
    titulo: it.title,
    completada: !!it.completed,
    completed: !!it.completed,
    ubicacion: it.location ? { latitud: it.location.latitude, longitud: it.location.longitude } : undefined,
    imagenUri: it.photoUri || undefined,
  };

  return { data: mapped };
};

export const actualizarTarea = async (
  token: string,
  id: string,
  data: {
    titulo?: string;
    completed?: boolean;
    imagenUri?: string;
    ubicacion?: { latitud: number; longitud: number };
  }
) => {
  const payload: any = {};
  if (data.titulo !== undefined) payload.title = data.titulo;
  if (data.completed !== undefined) payload.completed = data.completed;
  if (data.imagenUri) payload.photoUri = data.imagenUri;
  if (data.ubicacion) payload.location = { latitude: data.ubicacion.latitud, longitude: data.ubicacion.longitud };

  return apiFetch(`/todos/${id}`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
};
