type UploadImageInput = {
  uri: string;
  name: string;
  type: string;
};

export async function uploadImage(token: string, image: UploadImageInput) {
  const form = new FormData();

  form.append('image', {
    uri: image.uri,
    name: image.name,
    type: image.type,
  });

  const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL || 'https://todo-list.dobleb.cl'}/images`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: form as any,
  });

  let data: any = null;
  let rawText = '';
  try {
    rawText = await response.text();
    data = rawText ? JSON.parse(rawText) : null;
  } catch (_) {}

  if (!response.ok) {
    let message = 'Error al subir imagen';
    const raw = data?.error ?? data?.message ?? rawText ?? data;
    if (raw) {
      try {
        message = typeof raw === 'string' ? raw : JSON.stringify(raw);
      } catch (_) {
        message = String(raw);
      }
    }
    throw new Error(`${message} (status ${response.status})`);
  }

  return data?.data || null;
}

export function parseImagePathFromUrl(url: string) {
  try {
    const parsed = new URL(url);
    const parts = parsed.pathname.split('/').filter(Boolean);
    if (parts.length >= 2) {
      const userId = parts[0];
      const imageId = parts.slice(1).join('/');
      return { userId, imageId };
    }
  } catch (_) {}
  return null;
}

export async function deleteImageByUrl(token: string, url: string) {
  const parsed = parseImagePathFromUrl(url);
  if (!parsed) return;

  const { userId, imageId } = parsed;
  const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL || 'https://todo-list.dobleb.cl'}/images/${userId}/${imageId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    console.warn('No se pudo eliminar imagen', await response.text());
  }
}
