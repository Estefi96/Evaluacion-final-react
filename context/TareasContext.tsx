import React, { createContext, useContext, useState, ReactNode } from 'react';
import {
  obtenerTareas,
  crearTarea,
  eliminarTarea,
  completarTarea,
  actualizarTarea as actualizarTareaApi,
} from "../services/tareas.service";
import { deleteImageByUrl } from '../services/images.service';
import { useAuth } from './AuthContext';

export interface Tarea {
  id: string;
  userId?: string;
  titulo: string;
  completada: boolean;
  ubicacion?: {
    latitud: number;
    longitud: number;
  };
  imagenUri?: string;
}


interface TareasContextType {
  tareas: Tarea[];
  loading: boolean;
  fetchTareas: () => Promise<void>;
  agregarTarea: (data: { titulo: string; imagenUri?: string; ubicacion?: { latitud: number; longitud: number } }) => Promise<void>;
  eliminarTarea: (id: string) => Promise<void>;
  completarTarea: (id: string) => Promise<void>;
  actualizarTarea: (id: string, data: { titulo?: string; completed?: boolean; ubicacion?: { latitud: number; longitud: number }; imagenUri?: string }) => Promise<void>;
}

const TareasContext = createContext<TareasContextType | undefined>(undefined);

export const TareasProvider = ({ children }: { children: ReactNode }) => {
  const { token } = useAuth();
  const [tareas, setTareas] = useState<Tarea[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchTareas = async () => {
    if (!token) return;
    
    setLoading(true);
    try {
      const response = await obtenerTareas(token);
      setTareas(response.data);
    } catch (e) {
      console.log('Error obteniendo tareas', e);
    } finally {
      setLoading(false);
    }
  };

 const agregarTarea = async (data: {
  titulo: string;
  imagenUri?: string;
  ubicacion?: {
    latitud: number;
    longitud: number;
  };
}) => {
  if (!token) throw new Error('No hay token');

  if (!data.titulo.trim()) {
    throw new Error('Título requerido');
  }

  await crearTarea(token, data);
  await fetchTareas();
};

const actualizar = async (id: string, data: { titulo?: string; completed?: boolean; ubicacion?: { latitud: number; longitud: number }; imagenUri?: string }) => {
  if (!token) throw new Error('No hay token');
  await actualizarTareaApi(token, id, data);
  await fetchTareas();
};
  const eliminar = async (id: string) => {
    if (!token) return;
    const tarea = tareas.find((t) => t.id === id);
    try {
      if (tarea?.imagenUri) {
        await deleteImageByUrl(token, tarea.imagenUri);
      }
    } catch (e) {
      console.log('No se pudo eliminar imagen asociada', e);
    }

    await eliminarTarea(token, id);
    await fetchTareas();
  };

  const completar = async (id: string) => {
    if (!token) return;
    await completarTarea(token, id, true);
    await fetchTareas();
  };

  return (
    <TareasContext.Provider
      value={{
        tareas,
        loading,
        fetchTareas,
        agregarTarea,
        eliminarTarea: eliminar,
        completarTarea: completar,
        actualizarTarea: actualizar,
      }}
    >
      {children}
    </TareasContext.Provider>
  );
};

export const useTareas = () => {
  const ctx = useContext(TareasContext);
  if (!ctx) {
    throw new Error('useTareas debe usarse dentro de TareasProvider');
  }
  return ctx;
};
