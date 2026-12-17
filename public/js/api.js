// Petición HTTP genérica con fetch y gestión de errores de la API
async function request(url, options = {}) {
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  };

  let res;
  try {
    res = await fetch(url, config);
  } catch {
    throw new Error('No se pudo conectar con el servidor');
  }

  // DELETE devuelve 204 sin cuerpo, así que no se intenta leer JSON
  if (res.status === 204) {
    return null;
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const message = (data && data.error) ? data.error : 'Error inesperado en el servidor';
    throw new Error(message);
  }

  return data;
}

function createResourceApi(basePath) {
  return {
    list() {
      return request(basePath);
    },
    create(payload) {
      return request(basePath, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    },
    update(id, payload) {
      return request(`${basePath}/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
    },
    remove(id) {
      return request(`${basePath}/${id}`, {
        method: 'DELETE'
      });
    }
  };
}

const api = {
  devices: createResourceApi('/api/devices'),
  services: createResourceApi('/api/services'),
  maintenances: createResourceApi('/api/maintenances')
};
