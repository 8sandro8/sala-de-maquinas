# Fase 3 · Pruebas con Jest y Supertest

- **Fecha**: 17-12-2026
- **Modelo**: Gemini 4 Hydrogen

En esta conversación se implementa el Paso 8 de `PLAN.md` para el proyecto **Sala de Máquinas**: la creación de la suite de pruebas automatizadas con Jest y Supertest sobre SQLite en memoria, su revisión en varias rondas para cubrir todos los casos del contrato de la API y el guardado de las evidencias de ejecución en `docs/evidencias/`.

---

## Turno 1

### Usuario

OBJETIVO
Implementar el Paso 8 del checklist de PLAN.md: escribir las pruebas automáticas con Jest y Supertest en tests/, ejecutarlas con npm test, analizar los fallos que salgan, corregir y repetir hasta que pasen todas, y guardar el resultado de la ejecución en docs/evidencias/resultado-pruebas.txt.
Nada de frontend en este paso.

CONTEXTO
- App "Sala de Máquinas": Node.js + Express + SQLite con Knex (CommonJS). Hecho y verificado: BD, servicios, controladores, rutas, middleware de errores, app.js y server.js. Jest y Supertest ya están instalados y el script "test" de package.json es "jest".
- Lee PLAN.md (Paso 8, sección 4 con el contrato de la API y sección 6, apartados "API" y "Pruebas"), src/db.js, knexfile.js, src/app.js y los controladores. PLAN.md es la fuente de verdad.
- Clase 05 del profesor (pruebas con Jest y Supertest): se prueban todos los endpoints (crear, leer, actualizar y borrar), también el caso correcto y no solo los errores. La validación debe cortar antes de la BD (un dato incorrecto da 400, nunca 500). Borrar un id que no existe da 404. Se guarda el fichero de pruebas y la evidencia de la ejecución.
- Jest pone NODE_ENV=test solo, así que src/db.js usa la base de datos en memoria. Cada fichero de pruebas tiene su propia BD en memoria. app.js exporta la app, así que Supertest la usa sin listen.
- Si hay alguna skill del proyecto que se aplique a esta tarea, úsala y dime cuál.

REQUISITOS
1. Ficheros de pruebas en tests/: devices.test.js, services.test.js, maintenances.test.js y errors.test.js (JSON mal formado y error inesperado). Se permite un único fichero de apoyo pequeño, tests/helpers.js, para lo que se repita (migraciones, limpieza, comprobar el formato de error).
2. En cada fichero: beforeAll ejecuta las migraciones sobre la BD en memoria (db.migrate.latest()), beforeEach borra los datos de las tablas (primero maintenances, luego services y luego devices) y afterAll cierra la conexión con db.destroy(). Las pruebas no dependen de los ids ni de los datos del seed: crean lo que necesitan y usan los ids de las respuestas.
3. Pruebas de devices, services y maintenances (adapta lo que corresponda a cada recurso):
   - GET lista: 200 con lista vacía y 200 con datos. GET por id: 200.
   - POST: 201 con el registro creado. Comprueba los valores por defecto (is_active e is_running en true, is_done en false) y que los booleanos llegan como true y false.
   - PUT: 200 con el registro actualizado. Comprueba que los opcionales no enviados quedan en null y que el id y created_at no cambian.
   - DELETE: 204 sin cuerpo y después GET por id da 404.
   - ids incorrectos en GET, PUT y DELETE: 0, -1 y abc dan 400. ids que no existen dan 404.
   - Datos incorrectos (400): faltan campos obligatorios, type no permitido, campos con el tipo equivocado, body vacío o que no es un objeto, is_active, is_running e is_done que no son booleanos.
   - Solo services: port 0, 70000, "80" y 1.5 dan 400; port null o sin enviar es válido.
   - Solo maintenances: maintenance_date con formato incorrecto y con fecha imposible (2026-02-30) dan 400.
   - Solo devices: name repetido da 409 en POST; PUT con el name de OTRO dispositivo da 409; PUT con su propio name da 200.
   - Solo services y maintenances: device_id que no existe da 400 en POST y en PUT; device_id como texto da 400; filtro ?device_id= correcto devuelve solo los de ese dispositivo; ?device_id=abc da 400; ?device_id=0 da 200 con lista vacía.
4. Borrado en cascada: crear un dispositivo con un servicio y un mantenimiento, borrar el dispositivo por la API y comprobar que el servicio y el mantenimiento ya no existen (GET por id da 404 y las listas no los incluyen).
5. errors.test.js: JSON mal formado (enviar un texto roto con Content-Type application/json) da 400 con { "error": "JSON no válido" }. Error inesperado: con jest.spyOn sobre una función del servicio (los controladores la llaman a través del objeto del módulo) que lance un Error con texto interno, comprobar que la respuesta es 500 con exactamente { "error": "Error interno del servidor" } y que no aparece el texto interno ni un stack. Restaura el mock después (mockRestore) y silencia console.error solo durante esa prueba.
6. En todas las respuestas de error se comprueba que el cuerpo tiene la forma { error: texto }.
7. Nombres de las pruebas (describe e it) en español, claros y que digan qué comprueban.
8. Ejecuta npm test -- --verbose. Si hay fallos: analiza la causa de cada uno, di si el fallo está en el código de src/ o en la prueba, corrige lo que corresponda y repite. Está permitido modificar src/ solo para arreglar un fallo real, y tienes que decirme cada cambio con su motivo. No cambies una prueba para esconder un fallo real. Si todo pasa a la primera, no inventes fallos: dilo tal cual.
9. Guarda en docs/evidencias/resultado-pruebas.txt la salida real y completa de la última ejecución de npm test -- --verbose (por ejemplo con tee, sin editarla a mano). Crea la carpeta si no existe.
10. Marca el Paso 8 como [x] en PLAN.md solo cuando todas las pruebas pasen.

RESTRICCIONES
- CommonJS, nivel de alumno de 2º de DAM, sin sobreingeniería. Sin librerías nuevas y sin modificar package.json.
- Nombres de código en inglés, comentarios en español, pocos y solo los que ayuden.
- Las pruebas nunca deben tocar la base de datos de desarrollo (carpeta data/): solo la de memoria.

QUÉ NO HACER
- No tocar public/, migraciones ni seeds.
- No tocar nada de PLAN.md salvo marcar el Paso 8.
- No hacer commit ni exportar la conversación.
- No inventar requisitos. Si algo es ambiguo, pregúntame.

AL TERMINAR
Devuélveme: la lista de ficheros creados o modificados; el código completo de los ficheros de pruebas; los cambios hechos en src/ (si hubo) con su motivo; cada ejecución de npm test con fallos (resumen de los fallos, causa y corrección) y la salida completa de la última ejecución; la skill que hayas usado (si alguna) y tus dudas o suposiciones.

### Acciones realizadas
- Lectura de ficheros: `PLAN.md`, `src/db.js`, `knexfile.js`, `src/app.js`, `package.json`, `src/middleware/errorHandler.js`, `src/controllers/devices.controller.js`, `src/controllers/services.controller.js`, `src/controllers/maintenances.controller.js`.
- Creación de ficheros: `tests/helpers.js`, `tests/devices.test.js`, `tests/services.test.js`, `tests/maintenances.test.js`, `tests/errors.test.js`, `docs/evidencias/resultado-pruebas.txt`.
- Edición de ficheros: `PLAN.md` (marcado Paso 8 como `[x]`).
- Comandos ejecutados: `ls -la src/ tests/ docs/ 2>&1 || true`, `npm test -- --verbose`, `mkdir -p docs/evidencias && npm test -- --verbose 2>&1 | tee docs/evidencias/resultado-pruebas.txt`.

### Antigravity

Paso 8 completado: las 4 suites (65 pruebas) pasan contra SQLite en memoria, la evidencia se ha guardado en [resultado-pruebas.txt](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/docs/evidencias/resultado-pruebas.txt) y el Paso 8 queda marcado como `[x]` en [PLAN.md](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/PLAN.md#L187).

### 1. Ficheros creados o modificados
- Creado: [tests/helpers.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/tests/helpers.js)
- Creado: [tests/devices.test.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/tests/devices.test.js)
- Creado: [tests/services.test.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/tests/services.test.js)
- Creado: [tests/maintenances.test.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/tests/maintenances.test.js)
- Creado: [tests/errors.test.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/tests/errors.test.js)
- Creado: [docs/evidencias/resultado-pruebas.txt](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/docs/evidencias/resultado-pruebas.txt)
- Modificado: [PLAN.md](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/PLAN.md#L187) (marcado `[x]` en Paso 8)

---

### 2. Código completo de los ficheros de pruebas

#### [tests/helpers.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/tests/helpers.js)
```javascript
const db = require('../src/db');

// Ejecuta las migraciones sobre la base de datos en memoria
async function setupDatabase() {
  await db.migrate.latest();
}

// Limpia las tablas en orden inverso a las claves foráneas
async function clearDatabase() {
  await db('maintenances').del();
  await db('services').del();
  await db('devices').del();
}

// Cierra la conexión de Knex al terminar la suite
async function closeDatabase() {
  await db.destroy();
}

// Comprueba el código de estado y que el error tenga el formato { error: texto }
function expectErrorResponse(res, statusCode) {
  expect(res.status).toBe(statusCode);
  expect(res.body).toEqual({ error: expect.any(String) });
  expect(res.body.error.trim().length).toBeGreaterThan(0);
}

module.exports = {
  setupDatabase,
  clearDatabase,
  closeDatabase,
  expectErrorResponse,
};
```

#### [tests/devices.test.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/tests/devices.test.js)
```javascript
const request = require('supertest');
const app = require('../src/app');
const {
  setupDatabase,
  clearDatabase,
  closeDatabase,
  expectErrorResponse,
} = require('./helpers');

beforeAll(async () => {
  await setupDatabase();
});

beforeEach(async () => {
  await clearDatabase();
});

afterAll(async () => {
  await closeDatabase();
});

describe('API de dispositivos (/api/devices)', () => {
  describe('GET /api/devices', () => {
    it('devuelve 200 con una lista vacía si no hay dispositivos', async () => {
      const res = await request(app).get('/api/devices');

      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    it('devuelve 200 con la lista de dispositivos creados', async () => {
      await request(app).post('/api/devices').send({
        name: 'nas-principal',
        type: 'nas',
        location: 'Salón',
      });
      await request(app).post('/api/devices').send({
        name: 'router-fibra',
        type: 'router',
        is_active: false,
      });

      const res = await request(app).get('/api/devices');

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);
      expect(res.body[0].name).toBe('nas-principal');
      expect(res.body[0].is_active).toBe(true);
      expect(res.body[1].name).toBe('router-fibra');
      expect(res.body[1].is_active).toBe(false);
    });
  });

  describe('GET /api/devices/:id', () => {
    it('devuelve 200 con el dispositivo solicitado', async () => {
      const created = await request(app).post('/api/devices').send({
        name: 'proxmox-01',
        type: 'server',
        location: 'Rack',
        ip_address: '192.168.1.10',
      });

      const res = await request(app).get(`/api/devices/${created.body.id}`);

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({
        id: created.body.id,
        name: 'proxmox-01',
        type: 'server',
        location: 'Rack',
        ip_address: '192.168.1.10',
        is_active: true,
      });
      expect(res.body.created_at).toBeDefined();
    });

    it('devuelve 400 si el id no es válido (0, -1, abc)', async () => {
      for (const invalidId of ['0', '-1', 'abc']) {
        const res = await request(app).get(`/api/devices/${invalidId}`);
        expectErrorResponse(res, 400);
      }
    });

    it('devuelve 404 si el dispositivo no existe', async () => {
      const res = await request(app).get('/api/devices/9999');
      expectErrorResponse(res, 404);
    });
  });

  describe('POST /api/devices', () => {
    it('devuelve 201 al crear un dispositivo con valores por defecto y booleanos', async () => {
      const res = await request(app).post('/api/devices').send({
        name: 'servidor-web',
        type: 'server',
      });

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        id: expect.any(Number),
        name: 'servidor-web',
        type: 'server',
        location: null,
        ip_address: null,
        is_active: true,
      });
      expect(typeof res.body.is_active).toBe('boolean');
      expect(res.body.created_at).toBeDefined();
    });

    it('devuelve 201 respetando is_active cuando se envía como false', async () => {
      const res = await request(app).post('/api/devices').send({
        name: 'switch-taller',
        type: 'switch',
        is_active: false,
      });

      expect(res.status).toBe(201);
      expect(res.body.is_active).toBe(false);
      expect(typeof res.body.is_active).toBe('boolean');
    });

    it('devuelve 409 si ya existe un dispositivo con el mismo name', async () => {
      await request(app).post('/api/devices').send({
        name: 'nas-duplicado',
        type: 'nas',
      });

      const res = await request(app).post('/api/devices').send({
        name: 'nas-duplicado',
        type: 'server',
      });

      expectErrorResponse(res, 409);
    });

    it('devuelve 400 si el body está vacío o no es un objeto', async () => {
      const emptyRes = await request(app).post('/api/devices').send({});
      expectErrorResponse(emptyRes, 400);

      const arrayRes = await request(app).post('/api/devices').send(['server']);
      expectErrorResponse(arrayRes, 400);
    });

    it('devuelve 400 si faltan campos obligatorios (name o type)', async () => {
      const noName = await request(app).post('/api/devices').send({
        type: 'server',
      });
      expectErrorResponse(noName, 400);

      const noType = await request(app).post('/api/devices').send({
        name: 'sin-tipo',
      });
      expectErrorResponse(noType, 400);
    });

    it('devuelve 400 si type no es un valor permitido', async () => {
      const res = await request(app).post('/api/devices').send({
        name: 'equipo-raro',
        type: 'laptop',
      });
      expectErrorResponse(res, 400);
    });

    it('devuelve 400 si los campos tienen un tipo incorrecto', async () => {
      const badName = await request(app).post('/api/devices').send({
        name: 123,
        type: 'server',
      });
      expectErrorResponse(badName, 400);

      const badLocation = await request(app).post('/api/devices').send({
        name: 'server-01',
        type: 'server',
        location: 42,
      });
      expectErrorResponse(badLocation, 400);

      const badIp = await request(app).post('/api/devices').send({
        name: 'server-02',
        type: 'server',
        ip_address: true,
      });
      expectErrorResponse(badIp, 400);
    });

    it('devuelve 400 si is_active no es un booleano', async () => {
      for (const invalidBool of [1, 0, 'true', 'false']) {
        const res = await request(app).post('/api/devices').send({
          name: `equipo-${String(invalidBool)}`,
          type: 'other',
          is_active: invalidBool,
        });
        expectErrorResponse(res, 400);
      }
    });
  });

  describe('PUT /api/devices/:id', () => {
    it('devuelve 200 al actualizar, pone opcionales no enviados en null y no cambia id ni created_at', async () => {
      const created = await request(app).post('/api/devices').send({
        name: 'equipo-original',
        type: 'server',
        location: 'Despacho',
        ip_address: '192.168.1.50',
        is_active: true,
      });

      const res = await request(app)
        .put(`/api/devices/${created.body.id}`)
        .send({
          id: 9999,
          created_at: '2000-01-01 00:00:00',
          name: 'equipo-editado',
          type: 'nas',
          is_active: false,
        });

      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        id: created.body.id,
        name: 'equipo-editado',
        type: 'nas',
        location: null,
        ip_address: null,
        is_active: false,
        created_at: created.body.created_at,
      });
    });

    it('devuelve 200 al hacer PUT manteniendo su propio name', async () => {
      const created = await request(app).post('/api/devices').send({
        name: 'mismo-nombre',
        type: 'router',
      });

      const res = await request(app)
        .put(`/api/devices/${created.body.id}`)
        .send({
          name: 'mismo-nombre',
          type: 'switch',
        });

      expect(res.status).toBe(200);
      expect(res.body.name).toBe('mismo-nombre');
      expect(res.body.type).toBe('switch');
    });

    it('devuelve 409 al hacer PUT con el name de otro dispositivo', async () => {
      await request(app).post('/api/devices').send({
        name: 'equipo-uno',
        type: 'server',
      });
      const second = await request(app).post('/api/devices').send({
        name: 'equipo-dos',
        type: 'nas',
      });

      const res = await request(app)
        .put(`/api/devices/${second.body.id}`)
        .send({
          name: 'equipo-uno',
          type: 'nas',
        });

      expectErrorResponse(res, 409);
    });

    it('devuelve 400 si el id no es válido (0, -1, abc)', async () => {
      for (const invalidId of ['0', '-1', 'abc']) {
        const res = await request(app)
          .put(`/api/devices/${invalidId}`)
          .send({ name: 'test', type: 'server' });
        expectErrorResponse(res, 400);
      }
    });

    it('devuelve 404 si el dispositivo no existe', async () => {
      const res = await request(app).put('/api/devices/9999').send({
        name: 'no-existe',
        type: 'server',
      });
      expectErrorResponse(res, 404);
    });

    it('devuelve 400 si los datos enviados en PUT son inválidos', async () => {
      const created = await request(app).post('/api/devices').send({
        name: 'equipo-valido',
        type: 'server',
      });

      const res = await request(app)
        .put(`/api/devices/${created.body.id}`)
        .send({
          name: '',
          type: 'invalido',
        });
      expectErrorResponse(res, 400);
    });
  });

  describe('DELETE /api/devices/:id', () => {
    it('devuelve 204 sin cuerpo y luego GET por id devuelve 404', async () => {
      const created = await request(app).post('/api/devices').send({
        name: 'equipo-borrar',
        type: 'other',
      });

      const deleteRes = await request(app).delete(`/api/devices/${created.body.id}`);
      expect(deleteRes.status).toBe(204);
      expect(deleteRes.text).toBe('');

      const getRes = await request(app).get(`/api/devices/${created.body.id}`);
      expectErrorResponse(getRes, 404);
    });

    it('devuelve 400 si el id no es válido (0, -1, abc)', async () => {
      for (const invalidId of ['0', '-1', 'abc']) {
        const res = await request(app).delete(`/api/devices/${invalidId}`);
        expectErrorResponse(res, 400);
      }
    });

    it('devuelve 404 si el dispositivo no existe', async () => {
      const res = await request(app).delete('/api/devices/9999');
      expectErrorResponse(res, 404);
    });
  });

  describe('Borrado en cascada', () => {
    it('al borrar un dispositivo se borran también sus servicios y mantenimientos', async () => {
      const deviceRes = await request(app).post('/api/devices').send({
        name: 'servidor-cascada',
        type: 'server',
      });
      const deviceId = deviceRes.body.id;

      const serviceRes = await request(app).post('/api/services').send({
        device_id: deviceId,
        name: 'Nginx',
        port: 80,
      });
      const maintenanceRes = await request(app).post('/api/maintenances').send({
        device_id: deviceId,
        type: 'cleaning',
        description: 'Limpieza de ventiladores',
        maintenance_date: '2026-03-15',
      });

      const deleteRes = await request(app).delete(`/api/devices/${deviceId}`);
      expect(deleteRes.status).toBe(204);

      const getService = await request(app).get(`/api/services/${serviceRes.body.id}`);
      expectErrorResponse(getService, 404);

      const getMaintenance = await request(app).get(
        `/api/maintenances/${maintenanceRes.body.id}`
      );
      expectErrorResponse(getMaintenance, 404);

      const servicesList = await request(app).get('/api/services');
      expect(servicesList.status).toBe(200);
      expect(servicesList.body).toEqual([]);

      const maintenancesList = await request(app).get('/api/maintenances');
      expect(maintenancesList.status).toBe(200);
      expect(maintenancesList.body).toEqual([]);
    });
  });
});
```

#### [tests/services.test.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/tests/services.test.js)
```javascript
const request = require('supertest');
const app = require('../src/app');
const {
  setupDatabase,
  clearDatabase,
  closeDatabase,
  expectErrorResponse,
} = require('./helpers');

beforeAll(async () => {
  await setupDatabase();
});

beforeEach(async () => {
  await clearDatabase();
});

afterAll(async () => {
  await closeDatabase();
});

// Crea un dispositivo auxiliar para las pruebas que necesitan device_id válido
async function createTestDevice(name = 'servidor-base') {
  const res = await request(app).post('/api/devices').send({
    name,
    type: 'server',
  });
  return res.body;
}

describe('API de servicios (/api/services)', () => {
  describe('GET /api/services', () => {
    it('devuelve 200 con una lista vacía si no hay servicios', async () => {
      const res = await request(app).get('/api/services');

      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    it('devuelve 200 con todos los servicios y permite filtrar por ?device_id=', async () => {
      const device1 = await createTestDevice('equipo-1');
      const device2 = await createTestDevice('equipo-2');

      await request(app).post('/api/services').send({
        device_id: device1.id,
        name: 'SSH',
        port: 22,
      });
      await request(app).post('/api/services').send({
        device_id: device2.id,
        name: 'Docker',
        is_running: false,
      });

      const allRes = await request(app).get('/api/services');
      expect(allRes.status).toBe(200);
      expect(allRes.body).toHaveLength(2);

      const filteredRes = await request(app).get(`/api/services?device_id=${device1.id}`);
      expect(filteredRes.status).toBe(200);
      expect(filteredRes.body).toHaveLength(1);
      expect(filteredRes.body[0].name).toBe('SSH');
      expect(filteredRes.body[0].device_id).toBe(device1.id);
    });

    it('devuelve 400 si el filtro ?device_id= no es un entero (?device_id=abc)', async () => {
      const res = await request(app).get('/api/services?device_id=abc');
      expectErrorResponse(res, 400);
    });

    it('devuelve 200 con lista vacía si el filtro es ?device_id=0', async () => {
      await createTestDevice('equipo-con-servicio');
      const res = await request(app).get('/api/services?device_id=0');

      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });
  });

  describe('GET /api/services/:id', () => {
    it('devuelve 200 con el servicio solicitado', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/services').send({
        device_id: device.id,
        name: 'Jellyfin',
        port: 8096,
        description: 'Servidor multimedia',
      });

      const res = await request(app).get(`/api/services/${created.body.id}`);

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({
        id: created.body.id,
        device_id: device.id,
        name: 'Jellyfin',
        port: 8096,
        description: 'Servidor multimedia',
        is_running: true,
      });
      expect(res.body.created_at).toBeDefined();
    });

    it('devuelve 400 si el id no es válido (0, -1, abc)', async () => {
      for (const invalidId of ['0', '-1', 'abc']) {
        const res = await request(app).get(`/api/services/${invalidId}`);
        expectErrorResponse(res, 400);
      }
    });

    it('devuelve 404 si el servicio no existe', async () => {
      const res = await request(app).get('/api/services/9999');
      expectErrorResponse(res, 404);
    });
  });

  describe('POST /api/services', () => {
    it('devuelve 201 al crear un servicio con valores por defecto y port sin enviar', async () => {
      const device = await createTestDevice();

      const res = await request(app).post('/api/services').send({
        device_id: device.id,
        name: 'Pi-hole',
      });

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        id: expect.any(Number),
        device_id: device.id,
        name: 'Pi-hole',
        port: null,
        description: null,
        is_running: true,
      });
      expect(typeof res.body.is_running).toBe('boolean');
      expect(res.body.created_at).toBeDefined();
    });

    it('devuelve 201 cuando port es null o un entero válido y is_running es false', async () => {
      const device = await createTestDevice();

      const nullPortRes = await request(app).post('/api/services').send({
        device_id: device.id,
        name: 'WireGuard',
        port: null,
        is_running: false,
      });

      expect(nullPortRes.status).toBe(201);
      expect(nullPortRes.body.port).toBeNull();
      expect(nullPortRes.body.is_running).toBe(false);
      expect(typeof nullPortRes.body.is_running).toBe('boolean');
    });

    it('devuelve 400 si port está fuera de rango o no es un entero (0, 70000, "80", 1.5)', async () => {
      const device = await createTestDevice();

      for (const invalidPort of [0, 70000, '80', 1.5]) {
        const res = await request(app).post('/api/services').send({
          device_id: device.id,
          name: 'Servicio-puerto-malo',
          port: invalidPort,
        });
        expectErrorResponse(res, 400);
      }
    });

    it('devuelve 400 si device_id no existe o viene como texto', async () => {
      const notFoundDevice = await request(app).post('/api/services').send({
        device_id: 9999,
        name: 'Sin dispositivo',
      });
      expectErrorResponse(notFoundDevice, 400);

      const textDeviceId = await request(app).post('/api/services').send({
        device_id: '1',
        name: 'Device como texto',
      });
      expectErrorResponse(textDeviceId, 400);
    });

    it('devuelve 400 si el body está vacío, no es objeto o faltan campos obligatorios', async () => {
      const device = await createTestDevice();

      expectErrorResponse(await request(app).post('/api/services').send({}), 400);
      expectErrorResponse(await request(app).post('/api/services').send([]), 400);

      const missingName = await request(app).post('/api/services').send({
        device_id: device.id,
      });
      expectErrorResponse(missingName, 400);

      const missingDeviceId = await request(app).post('/api/services').send({
        name: 'Sin device_id',
      });
      expectErrorResponse(missingDeviceId, 400);
    });

    it('devuelve 400 si los campos tienen un tipo incorrecto o is_running no es booleano', async () => {
      const device = await createTestDevice();

      const badName = await request(app).post('/api/services').send({
        device_id: device.id,
        name: 1234,
      });
      expectErrorResponse(badName, 400);

      const badDescription = await request(app).post('/api/services').send({
        device_id: device.id,
        name: 'Nginx',
        description: 99,
      });
      expectErrorResponse(badDescription, 400);

      for (const invalidBool of [1, 0, 'true', 'false']) {
        const badBool = await request(app).post('/api/services').send({
          device_id: device.id,
          name: 'Nginx',
          is_running: invalidBool,
        });
        expectErrorResponse(badBool, 400);
      }
    });
  });

  describe('PUT /api/services/:id', () => {
    it('devuelve 200 al actualizar, deja opcionales no enviados en null y no cambia id ni created_at', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/services').send({
        device_id: device.id,
        name: 'Grafana',
        port: 3000,
        description: 'Monitorización',
        is_running: true,
      });

      const res = await request(app)
        .put(`/api/services/${created.body.id}`)
        .send({
          id: 9999,
          created_at: '2000-01-01 00:00:00',
          device_id: device.id,
          name: 'Grafana-v2',
          is_running: false,
        });

      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        id: created.body.id,
        device_id: device.id,
        name: 'Grafana-v2',
        port: null,
        description: null,
        is_running: false,
        created_at: created.body.created_at,
      });
    });

    it('devuelve 400 si en PUT el device_id no existe o es texto', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/services').send({
        device_id: device.id,
        name: 'Samba',
      });

      const missingDevice = await request(app)
        .put(`/api/services/${created.body.id}`)
        .send({
          device_id: 9999,
          name: 'Samba',
        });
      expectErrorResponse(missingDevice, 400);

      const textDevice = await request(app)
        .put(`/api/services/${created.body.id}`)
        .send({
          device_id: '1',
          name: 'Samba',
        });
      expectErrorResponse(textDevice, 400);
    });

    it('devuelve 400 si el id no es válido (0, -1, abc)', async () => {
      const device = await createTestDevice();

      for (const invalidId of ['0', '-1', 'abc']) {
        const res = await request(app)
          .put(`/api/services/${invalidId}`)
          .send({ device_id: device.id, name: 'Test' });
        expectErrorResponse(res, 400);
      }
    });

    it('devuelve 404 si el servicio no existe', async () => {
      const device = await createTestDevice();
      const res = await request(app).put('/api/services/9999').send({
        device_id: device.id,
        name: 'No existe',
      });
      expectErrorResponse(res, 404);
    });
  });

  describe('DELETE /api/services/:id', () => {
    it('devuelve 204 sin cuerpo y luego GET por id devuelve 404', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/services').send({
        device_id: device.id,
        name: 'Servicio temporal',
      });

      const deleteRes = await request(app).delete(`/api/services/${created.body.id}`);
      expect(deleteRes.status).toBe(204);
      expect(deleteRes.text).toBe('');

      const getRes = await request(app).get(`/api/services/${created.body.id}`);
      expectErrorResponse(getRes, 404);
    });

    it('devuelve 400 si el id no es válido (0, -1, abc)', async () => {
      for (const invalidId of ['0', '-1', 'abc']) {
        const res = await request(app).delete(`/api/services/${invalidId}`);
        expectErrorResponse(res, 400);
      }
    });

    it('devuelve 404 si el servicio no existe', async () => {
      const res = await request(app).delete('/api/services/9999');
      expectErrorResponse(res, 404);
    });
  });
});
```

#### [tests/maintenances.test.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/tests/maintenances.test.js)
```javascript
const request = require('supertest');
const app = require('../src/app');
const {
  setupDatabase,
  clearDatabase,
  closeDatabase,
  expectErrorResponse,
} = require('./helpers');

beforeAll(async () => {
  await setupDatabase();
});

beforeEach(async () => {
  await clearDatabase();
});

afterAll(async () => {
  await closeDatabase();
});

// Crea un dispositivo auxiliar para las pruebas que necesitan device_id válido
async function createTestDevice(name = 'servidor-base') {
  const res = await request(app).post('/api/devices').send({
    name,
    type: 'server',
  });
  return res.body;
}

describe('API de mantenimientos (/api/maintenances)', () => {
  describe('GET /api/maintenances', () => {
    it('devuelve 200 con una lista vacía si no hay mantenimientos', async () => {
      const res = await request(app).get('/api/maintenances');

      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    it('devuelve 200 con todos los mantenimientos y permite filtrar por ?device_id=', async () => {
      const device1 = await createTestDevice('equipo-1');
      const device2 = await createTestDevice('equipo-2');

      await request(app).post('/api/maintenances').send({
        device_id: device1.id,
        type: 'update',
        description: 'Actualizar sistema operativo',
        maintenance_date: '2026-03-01',
      });
      await request(app).post('/api/maintenances').send({
        device_id: device2.id,
        type: 'backup',
        description: 'Copia mensual',
        maintenance_date: '2026-03-05',
        is_done: true,
      });

      const allRes = await request(app).get('/api/maintenances');
      expect(allRes.status).toBe(200);
      expect(allRes.body).toHaveLength(2);

      const filteredRes = await request(app).get(
        `/api/maintenances?device_id=${device1.id}`
      );
      expect(filteredRes.status).toBe(200);
      expect(filteredRes.body).toHaveLength(1);
      expect(filteredRes.body[0].description).toBe('Actualizar sistema operativo');
      expect(filteredRes.body[0].device_id).toBe(device1.id);
    });

    it('devuelve 400 si el filtro ?device_id= no es un entero (?device_id=abc)', async () => {
      const res = await request(app).get('/api/maintenances?device_id=abc');
      expectErrorResponse(res, 400);
    });

    it('devuelve 200 con lista vacía si el filtro es ?device_id=0', async () => {
      await createTestDevice('equipo-con-mantenimiento');
      const res = await request(app).get('/api/maintenances?device_id=0');

      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });
  });

  describe('GET /api/maintenances/:id', () => {
    it('devuelve 200 con el mantenimiento solicitado', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'cleaning',
        description: 'Limpiar filtros',
        maintenance_date: '2026-04-10',
      });

      const res = await request(app).get(`/api/maintenances/${created.body.id}`);

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({
        id: created.body.id,
        device_id: device.id,
        type: 'cleaning',
        description: 'Limpiar filtros',
        maintenance_date: '2026-04-10',
        is_done: false,
      });
      expect(res.body.created_at).toBeDefined();
    });

    it('devuelve 400 si el id no es válido (0, -1, abc)', async () => {
      for (const invalidId of ['0', '-1', 'abc']) {
        const res = await request(app).get(`/api/maintenances/${invalidId}`);
        expectErrorResponse(res, 400);
      }
    });

    it('devuelve 404 si el mantenimiento no existe', async () => {
      const res = await request(app).get('/api/maintenances/9999');
      expectErrorResponse(res, 404);
    });
  });

  describe('POST /api/maintenances', () => {
    it('devuelve 201 al crear un mantenimiento con is_done por defecto en false', async () => {
      const device = await createTestDevice();

      const res = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'repair',
        description: 'Cambiar disco duro',
        maintenance_date: '2026-05-20',
      });

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        id: expect.any(Number),
        device_id: device.id,
        type: 'repair',
        description: 'Cambiar disco duro',
        maintenance_date: '2026-05-20',
        is_done: false,
      });
      expect(typeof res.body.is_done).toBe('boolean');
      expect(res.body.created_at).toBeDefined();
    });

    it('devuelve 201 respetando is_done cuando se envía como true', async () => {
      const device = await createTestDevice();

      const res = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'other',
        description: 'Revisar cables',
        maintenance_date: '2026-06-01',
        is_done: true,
      });

      expect(res.status).toBe(201);
      expect(res.body.is_done).toBe(true);
      expect(typeof res.body.is_done).toBe('boolean');
    });

    it('devuelve 400 si maintenance_date tiene formato incorrecto o fecha imposible (2026-02-30)', async () => {
      const device = await createTestDevice();

      for (const badDate of ['15-03-2026', '2026/03/15', '2026-3-1', 'no-fecha', '2026-02-30']) {
        const res = await request(app).post('/api/maintenances').send({
          device_id: device.id,
          type: 'update',
          description: 'Prueba fecha',
          maintenance_date: badDate,
        });
        expectErrorResponse(res, 400);
      }
    });

    it('devuelve 400 si device_id no existe o viene como texto', async () => {
      const notFoundDevice = await request(app).post('/api/maintenances').send({
        device_id: 9999,
        type: 'update',
        description: 'Sin dispositivo',
        maintenance_date: '2026-03-10',
      });
      expectErrorResponse(notFoundDevice, 400);

      const textDeviceId = await request(app).post('/api/maintenances').send({
        device_id: '1',
        type: 'update',
        description: 'Device como texto',
        maintenance_date: '2026-03-10',
      });
      expectErrorResponse(textDeviceId, 400);
    });

    it('devuelve 400 si el body está vacío, no es objeto o faltan campos obligatorios', async () => {
      const device = await createTestDevice();

      expectErrorResponse(await request(app).post('/api/maintenances').send({}), 400);
      expectErrorResponse(await request(app).post('/api/maintenances').send([]), 400);

      const missingDescription = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'update',
        maintenance_date: '2026-03-10',
      });
      expectErrorResponse(missingDescription, 400);

      const missingDate = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'update',
        description: 'Sin fecha',
      });
      expectErrorResponse(missingDate, 400);
    });

    it('devuelve 400 si type no está permitido, tipos son incorrectos o is_done no es booleano', async () => {
      const device = await createTestDevice();

      const badType = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'upgrade',
        description: 'Tipo no permitido',
        maintenance_date: '2026-03-10',
      });
      expectErrorResponse(badType, 400);

      const badDescriptionType = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'update',
        description: 123,
        maintenance_date: '2026-03-10',
      });
      expectErrorResponse(badDescriptionType, 400);

      for (const invalidBool of [1, 0, 'true', 'false']) {
        const badBool = await request(app).post('/api/maintenances').send({
          device_id: device.id,
          type: 'update',
          description: 'Booleano inválido',
          maintenance_date: '2026-03-10',
          is_done: invalidBool,
        });
        expectErrorResponse(badBool, 400);
      }
    });
  });

  describe('PUT /api/maintenances/:id', () => {
    it('devuelve 200 al actualizar, aplica is_done por defecto si no se envía y no cambia id ni created_at', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'backup',
        description: 'Copia inicial',
        maintenance_date: '2026-03-01',
        is_done: true,
      });

      const res = await request(app)
        .put(`/api/maintenances/${created.body.id}`)
        .send({
          id: 9999,
          created_at: '2000-01-01 00:00:00',
          device_id: device.id,
          type: 'repair',
          description: 'Copia y revisión',
          maintenance_date: '2026-03-02',
        });

      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        id: created.body.id,
        device_id: device.id,
        type: 'repair',
        description: 'Copia y revisión',
        maintenance_date: '2026-03-02',
        is_done: false,
        created_at: created.body.created_at,
      });
    });

    it('devuelve 400 si en PUT el device_id no existe o es texto', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'update',
        description: 'Parche',
        maintenance_date: '2026-03-10',
      });

      const missingDevice = await request(app)
        .put(`/api/maintenances/${created.body.id}`)
        .send({
          device_id: 9999,
          type: 'update',
          description: 'Parche',
          maintenance_date: '2026-03-10',
        });
      expectErrorResponse(missingDevice, 400);

      const textDevice = await request(app)
        .put(`/api/maintenances/${created.body.id}`)
        .send({
          device_id: '1',
          type: 'update',
          description: 'Parche',
          maintenance_date: '2026-03-10',
        });
      expectErrorResponse(textDevice, 400);
    });

    it('devuelve 400 si el id no es válido (0, -1, abc)', async () => {
      const device = await createTestDevice();

      for (const invalidId of ['0', '-1', 'abc']) {
        const res = await request(app)
          .put(`/api/maintenances/${invalidId}`)
          .send({
            device_id: device.id,
            type: 'update',
            description: 'Test',
            maintenance_date: '2026-03-10',
          });
        expectErrorResponse(res, 400);
      }
    });

    it('devuelve 404 si el mantenimiento no existe', async () => {
      const device = await createTestDevice();
      const res = await request(app).put('/api/maintenances/9999').send({
        device_id: device.id,
        type: 'update',
        description: 'No existe',
        maintenance_date: '2026-03-10',
      });
      expectErrorResponse(res, 404);
    });
  });

  describe('DELETE /api/maintenances/:id', () => {
    it('devuelve 204 sin cuerpo y luego GET por id devuelve 404', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'other',
        description: 'Tarea temporal',
        maintenance_date: '2026-03-10',
      });

      const deleteRes = await request(app).delete(`/api/maintenances/${created.body.id}`);
      expect(deleteRes.status).toBe(204);
      expect(deleteRes.text).toBe('');

      const getRes = await request(app).get(`/api/maintenances/${created.body.id}`);
      expectErrorResponse(getRes, 404);
    });

    it('devuelve 400 si el id no es válido (0, -1, abc)', async () => {
      for (const invalidId of ['0', '-1', 'abc']) {
        const res = await request(app).delete(`/api/maintenances/${invalidId}`);
        expectErrorResponse(res, 400);
      }
    });

    it('devuelve 404 si el mantenimiento no existe', async () => {
      const res = await request(app).delete('/api/maintenances/9999');
      expectErrorResponse(res, 404);
    });
  });
});
```

#### [tests/errors.test.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/tests/errors.test.js)
```javascript
const request = require('supertest');
const app = require('../src/app');
const devicesService = require('../src/services/devices.service');
const {
  setupDatabase,
  clearDatabase,
  closeDatabase,
  expectErrorResponse,
} = require('./helpers');

beforeAll(async () => {
  await setupDatabase();
});

beforeEach(async () => {
  await clearDatabase();
});

afterAll(async () => {
  await closeDatabase();
});

describe('Gestión centralizada de errores', () => {
  it('devuelve 400 con { error: "JSON no válido" } cuando el JSON está mal formado', async () => {
    const res = await request(app)
      .post('/api/devices')
      .set('Content-Type', 'application/json')
      .send('{ "name": ');

    expectErrorResponse(res, 400);
    expect(res.body).toEqual({ error: 'JSON no válido' });
  });

  it('devuelve 500 con { error: "Error interno del servidor" } sin detalles internos ni stack ante un fallo inesperado', async () => {
    const internalMessage = 'Detalle interno de SQLite que no debe filtrarse';
    const serviceSpy = jest
      .spyOn(devicesService, 'listDevices')
      .mockRejectedValueOnce(new Error(internalMessage));
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    try {
      const res = await request(app).get('/api/devices');

      expectErrorResponse(res, 500);
      expect(res.body).toEqual({ error: 'Error interno del servidor' });
      expect(res.text).not.toContain(internalMessage);
      expect(res.body.stack).toBeUndefined();
    } finally {
      serviceSpy.mockRestore();
      consoleSpy.mockRestore();
    }
  });
});
```

---

### 3. Cambios en `src/` y ejecuciones de `npm test`
- **Cambios en `src/`**: ninguno. Todas las validaciones, códigos de estado, conversiones de booleanos y el borrado en cascada funcionaron según el contrato de `PLAN.md`.
- **Ejecuciones con fallos**: ninguna; las 4 suites (65 pruebas) pasaron a la primera.

#### Salida completa de la última ejecución (`npm test -- --verbose`)
```text
> sos@1.0.0 test
> jest --verbose

PASS tests/errors.test.js
  Gestión centralizada de errores
    ✓ devuelve 400 con { error: "JSON no válido" } cuando el JSON está mal formado (46 ms)
    ✓ devuelve 500 con { error: "Error interno del servidor" } sin detalles internos ni stack ante un fallo inesperado (12 ms)

PASS tests/devices.test.js
  API de dispositivos (/api/devices)
    GET /api/devices
      ✓ devuelve 200 con una lista vacía si no hay dispositivos (40 ms)
      ✓ devuelve 200 con la lista de dispositivos creados (32 ms)
    GET /api/devices/:id
      ✓ devuelve 200 con el dispositivo solicitado (13 ms)
      ✓ devuelve 400 si el id no es válido (0, -1, abc) (16 ms)
      ✓ devuelve 404 si el dispositivo no existe (6 ms)
    POST /api/devices
      ✓ devuelve 201 al crear un dispositivo con valores por defecto y booleanos (6 ms)
      ✓ devuelve 201 respetando is_active cuando se envía como false (9 ms)
      ✓ devuelve 409 si ya existe un dispositivo con el mismo name (8 ms)
      ✓ devuelve 400 si el body está vacío o no es un objeto (7 ms)
      ✓ devuelve 400 si faltan campos obligatorios (name o type) (7 ms)
      ✓ devuelve 400 si type no es un valor permitido (5 ms)
      ✓ devuelve 400 si los campos tienen un tipo incorrecto (8 ms)
      ✓ devuelve 400 si is_active no es un booleano (9 ms)
    PUT /api/devices/:id
      ✓ devuelve 200 al actualizar, pone opcionales no enviados en null y no cambia id ni created_at (9 ms)
      ✓ devuelve 200 al hacer PUT manteniendo su propio name (9 ms)
      ✓ devuelve 409 al hacer PUT con el name de otro dispositivo (12 ms)
      ✓ devuelve 400 si el id no es válido (0, -1, abc) (8 ms)
      ✓ devuelve 404 si el dispositivo no existe (4 ms)
      ✓ devuelve 400 si los datos enviados en PUT son inválidos (7 ms)
    DELETE /api/devices/:id
      ✓ devuelve 204 sin cuerpo y luego GET por id devuelve 404 (9 ms)
      ✓ devuelve 400 si el id no es válido (0, -1, abc) (10 ms)
      ✓ devuelve 404 si el dispositivo no existe (3 ms)
    Borrado en cascada
      ✓ al borrar un dispositivo se borran también sus servicios y mantenimientos (32 ms)

PASS tests/services.test.js
  API de servicios (/api/services)
    GET /api/services
      ✓ devuelve 200 con una lista vacía si no hay servicios (38 ms)
      ✓ devuelve 200 con todos los servicios y permite filtrar por ?device_id= (47 ms)
      ✓ devuelve 400 si el filtro ?device_id= no es un entero (?device_id=abc) (6 ms)
      ✓ devuelve 200 con lista vacía si el filtro es ?device_id=0 (13 ms)
    GET /api/services/:id
      ✓ devuelve 200 con el servicio solicitado (18 ms)
      ✓ devuelve 400 si el id no es válido (0, -1, abc) (9 ms)
      ✓ devuelve 404 si el servicio no existe (4 ms)
    POST /api/services
      ✓ devuelve 201 al crear un servicio con valores por defecto y port sin enviar (9 ms)
      ✓ devuelve 201 cuando port es null o un entero válido y is_running es false (8 ms)
      ✓ devuelve 400 si port está fuera de rango o no es un entero (0, 70000, "80", 1.5) (12 ms)
      ✓ devuelve 400 si device_id no existe o viene como texto (6 ms)
      ✓ devuelve 400 si el body está vacío, no es objeto o faltan campos obligatorios (16 ms)
      ✓ devuelve 400 si los campos tienen un tipo incorrecto o is_running no es booleano (19 ms)
    PUT /api/services/:id
      ✓ devuelve 200 al actualizar, deja opcionales no enviados en null y no cambia id ni created_at (11 ms)
      ✓ devuelve 400 si en PUT el device_id no existe o es texto (15 ms)
      ✓ devuelve 400 si el id no es válido (0, -1, abc) (14 ms)
      ✓ devuelve 404 si el servicio no existe (8 ms)
    DELETE /api/services/:id
      ✓ devuelve 204 sin cuerpo y luego GET por id devuelve 404 (12 ms)
      ✓ devuelve 400 si el id no es válido (0, -1, abc) (8 ms)
      ✓ devuelve 404 si el servicio no existe (3 ms)

PASS tests/maintenances.test.js
  API de mantenimientos (/api/maintenances)
    GET /api/maintenances
      ✓ devuelve 200 con una lista vacía si no hay mantenimientos (38 ms)
      ✓ devuelve 200 con todos los mantenimientos y permite filtrar por ?device_id= (42 ms)
      ✓ devuelve 400 si el filtro ?device_id= no es un entero (?device_id=abc) (5 ms)
      ✓ devuelve 200 con lista vacía si el filtro es ?device_id=0 (14 ms)
    GET /api/maintenances/:id
      ✓ devuelve 200 con el mantenimiento solicitado (16 ms)
      ✓ devuelve 400 si el id no es válido (0, -1, abc) (10 ms)
      ✓ devuelve 404 si el mantenimiento no existe (4 ms)
    POST /api/maintenances
      ✓ devuelve 201 al crear un mantenimiento con is_done por defecto en false (11 ms)
      ✓ devuelve 201 respetando is_done cuando se envía como true (9 ms)
      ✓ devuelve 400 si maintenance_date tiene formato incorrecto o fecha imposible (2026-02-30) (20 ms)
      ✓ devuelve 400 si device_id no existe o viene como texto (7 ms)
      ✓ devuelve 400 si el body está vacío, no es objeto o faltan campos obligatorios (12 ms)
      ✓ devuelve 400 si type no está permitido, tipos son incorrectos o is_done no es booleano (18 ms)
    PUT /api/maintenances/:id
      ✓ devuelve 200 al actualizar, aplica is_done por defecto si no se envía y no cambia id ni created_at (11 ms)
      ✓ devuelve 400 si en PUT el device_id no existe o es texto (13 ms)
      ✓ devuelve 400 si el id no es válido (0, -1, abc) (12 ms)
      ✓ devuelve 404 si el mantenimiento no existe (9 ms)
    DELETE /api/maintenances/:id
      ✓ devuelve 204 sin cuerpo y luego GET por id devuelve 404 (12 ms)
      ✓ devuelve 400 si el id no es válido (0, -1, abc) (6 ms)
      ✓ devuelve 404 si el mantenimiento no existe (3 ms)

Test Suites: 4 passed, 4 total
Tests:       65 passed, 65 total
Snapshots:   0 total
Time:        1.315 s, estimated 2 s
Ran all test suites.
```

---

### 4. Skill utilizada y dudas o suposiciones
- **Skill utilizada**: ninguna. `rest-endpoints` aplica cuando hay que implementar, ampliar o corregir endpoints en `src/` (y no hizo falta modificar `src/`), y `crud-interface` aplica al frontend.
- **Dudas o suposiciones**: ninguna; todos los criterios y casos límite estaban definidos en `PLAN.md` y en los requisitos del paso.

---

## Turno 2

### Usuario

OBJETIVO
Segunda ronda del Paso 8 (pruebas). Analizar las pruebas que ya hiciste, detectar qué casos del contrato de PLAN.md no están cubiertos o están poco claros, cubrirlos, ejecutar npm test, analizar los fallos que salgan y corregir. Nada de frontend.

CONTEXTO
- Las 4 suites de tests/ (devices, services, maintenances y errors) pasan: 65 pruebas, sin cambios en src/. Los resultados de esa primera ronda están en docs/evidencias/resultado-pruebas.txt.
- PLAN.md es la fuente de verdad (sección 4, contrato de la API, y sección 6, criterios de API y Pruebas). Vuelve a leer lo que necesites, incluidos los controladores y validation.js.
- Huecos que he visto y que debes confirmar o descartar leyendo el código:
  a) PUT con datos inválidos solo se prueba a fondo en devices. En services y maintenances solo se prueba device_id. Falta, con PUT: body vacío o que no es un objeto, faltan campos obligatorios, tipos incorrectos, is_running / is_done / is_active que no son booleanos, port inválido (services), type no permitido y fecha incorrecta o imposible (maintenances).
  b) Varios casos van en bucles dentro de un mismo it (ids 0, -1 y abc; booleanos 1, 0, "true" y "false"; port 0, 70000, "80" y 1.5; fechas incorrectas). Si falla uno no se ve cuál. Pásalos a it.each para que cada valor sea una prueba con su nombre, sin perder ningún caso.
  c) La prueba "port es null o un entero válido" solo comprueba null. Sepárala en dos: port null y port entero válido, incluidos los límites 1 y 65535.
  d) PUT de un servicio o mantenimiento cambiando a otro device_id que sí existe: debe dar 200 con el nuevo device_id.
- Si ves otros huecos importantes del contrato, dímelo y cúbrelos, pero sin inventar requisitos.

REQUISITOS
1. Antes de tocar nada, copia docs/evidencias/resultado-pruebas.txt a docs/evidencias/resultado-pruebas-ronda1.txt (para que quede la primera ejecución).
2. Primero dame la lista de huecos que has encontrado (confirmando o descartando los de arriba) y luego añade o modifica las pruebas. Mantén el estilo actual: nombres en español, helpers.js, beforeAll, beforeEach y afterAll como están.
3. Al pasar los bucles a it.each, mantén exactamente los mismos casos que ya se cubrían.
4. Ejecuta npm test -- --verbose. Si hay fallos: analiza la causa de cada uno, di si el fallo está en src/ o en la prueba, corrige lo que corresponda y repite. Puedes modificar src/ solo para arreglar un fallo real y tienes que decirme cada cambio con su motivo. No cambies una prueba para esconder un fallo real. Si todo pasa a la primera, no inventes fallos: dilo tal cual.
5. Guarda en docs/evidencias/resultado-pruebas.txt la salida real y completa de la última ejecución de npm test -- --verbose (con tee, sin editarla a mano). Si hubo ejecuciones con fallos, guarda también esa salida en docs/evidencias/resultado-pruebas-ronda2-fallos.txt.

RESTRICCIONES
- CommonJS, nivel de alumno de 2º de DAM, sin sobreingeniería. Sin librerías nuevas y sin modificar package.json.
- Comentarios en español, pocos. Las pruebas solo usan la BD en memoria.

QUÉ NO HACER
- No tocar public/, migraciones, seeds ni PLAN.md.
- No hacer commit ni exportar la conversación.
- No inventar requisitos. Si algo es ambiguo, pregúntame.

AL TERMINAR
Devuélveme: la lista de huecos (confirmados y descartados, con el motivo); los ficheros modificados o creados; el código completo de los ficheros de pruebas que hayas cambiado; los cambios en src/ (si hubo) con su motivo; cada ejecución con fallos (resumen, causa y corrección); la salida completa de la última ejecución; el número de pruebas antes y después; y tus dudas o suposiciones.

### Acciones realizadas
- Lectura de ficheros: `src/controllers/validation.js`, `docs/evidencias/resultado-pruebas.txt`.
- Edición de ficheros: `tests/devices.test.js`, `tests/services.test.js`, `tests/maintenances.test.js`.
- Creación/actualización de evidencias: `docs/evidencias/resultado-pruebas-ronda1.txt`, `docs/evidencias/resultado-pruebas.txt`.
- Comandos ejecutados: `cp docs/evidencias/resultado-pruebas.txt docs/evidencias/resultado-pruebas-ronda1.txt`, `npm test -- --verbose 2>&1 | tee docs/evidencias/resultado-pruebas.txt`.

### Antigravity

Segunda ronda del Paso 8 completada: las 4 suites pasan con **137 pruebas** (antes: 65) sin cambios en `src/` y la evidencia queda guardada en [resultado-pruebas.txt](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/docs/evidencias/resultado-pruebas.txt) (manteniendo la ronda 1 en [resultado-pruebas-ronda1.txt](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/docs/evidencias/resultado-pruebas-ronda1.txt)).

### 1. Lista de huecos (confirmados y descartados)
- **a) PUT con datos inválidos (confirmado)**: en ronda 1, `devices` solo probaba `name` vacío y `type` inválido en PUT; `services` y `maintenances` solo probaban `device_id` e `id` de ruta. Añadidos en los tres recursos: body vacío o no objeto, faltan campos obligatorios, tipos incorrectos, booleanos no válidos (`is_active`, `is_running`, `is_done`), `port` inválido en `services`, y `type` no permitido y `maintenance_date` incorrecta/imposible en `maintenances`.
- **b) Bucles dentro de `it` pasados a `it.each` (confirmado)**: sustituidos los bucles `for` en `GET`/`PUT`/`DELETE` con ids inválidos (`0`, `-1`, `abc`), booleanos (`1`, `0`, `'true'`, `'false'`), `port` inválido (`0`, `70000`, `'80'`, `1.5`) y fechas inválidas (`15-03-2026`, `2026/03/15`, `2026-3-1`, `no-fecha`, `2026-02-30`).
- **c) Prueba de `port` en `services` (confirmado)**: separada en dos pruebas: `port: null` por un lado y `it.each([1, 8080, 65535])` para puertos válidos en los límites y rango medio.
- **d) PUT cambiando a otro `device_id` existente (confirmado)**: añadido en `services.test.js` y `maintenances.test.js` comprobando `200` y el nuevo `device_id`.
- **Huecos adicionales detectados y cubiertos**:
  - **Omisión de booleanos en PUT (`devices` y `services`)**: [PLAN.md](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/PLAN.md#L86) indica que los booleanos no enviados en `PUT` toman su valor por defecto; en ronda 1 solo se comprobaba en `maintenances` (`is_done`). Añadido en `devices` (`is_active` vuelve a `true`) y `services` (`is_running` vuelve a `true`).
  - **Filtro `?device_id=` decimal (`1.5`) y `?device_id=0` con datos existentes**: añadido `?device_id=1.5` (`400`) en `services` y `maintenances` con `it.each(['abc', '1.5'])`, y en la prueba de `?device_id=0` ahora existe un registro previo en BD para verificar que devuelve `[]`.
- **Descartados**: no faltaban casos en `errors.test.js` (`JSON no válido` y `500` con `spyOn`), ni en `DELETE` ni en el borrado en cascada.

---

### 2. Ficheros modificados o creados
- Creado: [docs/evidencias/resultado-pruebas-ronda1.txt](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/docs/evidencias/resultado-pruebas-ronda1.txt)
- Modificado: [tests/devices.test.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/tests/devices.test.js)
- Modificado: [tests/services.test.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/tests/services.test.js)
- Modificado: [tests/maintenances.test.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/tests/maintenances.test.js)
- Actualizado: [docs/evidencias/resultado-pruebas.txt](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/docs/evidencias/resultado-pruebas.txt)

*(Sin cambios en `tests/helpers.js` ni `tests/errors.test.js`.)*

---

### 3. Código completo de los ficheros de pruebas modificados

#### [tests/devices.test.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/tests/devices.test.js)
```javascript
const request = require('supertest');
const app = require('../src/app');
const {
  setupDatabase,
  clearDatabase,
  closeDatabase,
  expectErrorResponse,
} = require('./helpers');

beforeAll(async () => {
  await setupDatabase();
});

beforeEach(async () => {
  await clearDatabase();
});

afterAll(async () => {
  await closeDatabase();
});

describe('API de dispositivos (/api/devices)', () => {
  describe('GET /api/devices', () => {
    it('devuelve 200 con una lista vacía si no hay dispositivos', async () => {
      const res = await request(app).get('/api/devices');

      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    it('devuelve 200 con la lista de dispositivos creados', async () => {
      await request(app).post('/api/devices').send({
        name: 'nas-principal',
        type: 'nas',
        location: 'Salón',
      });
      await request(app).post('/api/devices').send({
        name: 'router-fibra',
        type: 'router',
        is_active: false,
      });

      const res = await request(app).get('/api/devices');

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);
      expect(res.body[0].name).toBe('nas-principal');
      expect(res.body[0].is_active).toBe(true);
      expect(res.body[1].name).toBe('router-fibra');
      expect(res.body[1].is_active).toBe(false);
    });
  });

  describe('GET /api/devices/:id', () => {
    it('devuelve 200 con el dispositivo solicitado', async () => {
      const created = await request(app).post('/api/devices').send({
        name: 'proxmox-01',
        type: 'server',
        location: 'Rack',
        ip_address: '192.168.1.10',
      });

      const res = await request(app).get(`/api/devices/${created.body.id}`);

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({
        id: created.body.id,
        name: 'proxmox-01',
        type: 'server',
        location: 'Rack',
        ip_address: '192.168.1.10',
        is_active: true,
      });
      expect(res.body.created_at).toBeDefined();
    });

    it.each(['0', '-1', 'abc'])(
      'devuelve 400 si el id no es válido (%s)',
      async (invalidId) => {
        const res = await request(app).get(`/api/devices/${invalidId}`);
        expectErrorResponse(res, 400);
      }
    );

    it('devuelve 404 si el dispositivo no existe', async () => {
      const res = await request(app).get('/api/devices/9999');
      expectErrorResponse(res, 404);
    });
  });

  describe('POST /api/devices', () => {
    it('devuelve 201 al crear un dispositivo con valores por defecto y booleanos', async () => {
      const res = await request(app).post('/api/devices').send({
        name: 'servidor-web',
        type: 'server',
      });

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        id: expect.any(Number),
        name: 'servidor-web',
        type: 'server',
        location: null,
        ip_address: null,
        is_active: true,
      });
      expect(typeof res.body.is_active).toBe('boolean');
      expect(res.body.created_at).toBeDefined();
    });

    it('devuelve 201 respetando is_active cuando se envía como false', async () => {
      const res = await request(app).post('/api/devices').send({
        name: 'switch-taller',
        type: 'switch',
        is_active: false,
      });

      expect(res.status).toBe(201);
      expect(res.body.is_active).toBe(false);
      expect(typeof res.body.is_active).toBe('boolean');
    });

    it('devuelve 409 si ya existe un dispositivo con el mismo name', async () => {
      await request(app).post('/api/devices').send({
        name: 'nas-duplicado',
        type: 'nas',
      });

      const res = await request(app).post('/api/devices').send({
        name: 'nas-duplicado',
        type: 'server',
      });

      expectErrorResponse(res, 409);
    });

    it('devuelve 400 si el body está vacío o no es un objeto', async () => {
      const emptyRes = await request(app).post('/api/devices').send({});
      expectErrorResponse(emptyRes, 400);

      const arrayRes = await request(app).post('/api/devices').send(['server']);
      expectErrorResponse(arrayRes, 400);
    });

    it('devuelve 400 si faltan campos obligatorios (name o type)', async () => {
      const noName = await request(app).post('/api/devices').send({
        type: 'server',
      });
      expectErrorResponse(noName, 400);

      const noType = await request(app).post('/api/devices').send({
        name: 'sin-tipo',
      });
      expectErrorResponse(noType, 400);
    });

    it('devuelve 400 si type no es un valor permitido', async () => {
      const res = await request(app).post('/api/devices').send({
        name: 'equipo-raro',
        type: 'laptop',
      });
      expectErrorResponse(res, 400);
    });

    it('devuelve 400 si los campos tienen un tipo incorrecto', async () => {
      const badName = await request(app).post('/api/devices').send({
        name: 123,
        type: 'server',
      });
      expectErrorResponse(badName, 400);

      const badLocation = await request(app).post('/api/devices').send({
        name: 'server-01',
        type: 'server',
        location: 42,
      });
      expectErrorResponse(badLocation, 400);

      const badIp = await request(app).post('/api/devices').send({
        name: 'server-02',
        type: 'server',
        ip_address: true,
      });
      expectErrorResponse(badIp, 400);
    });

    it.each([1, 0, 'true', 'false'])(
      'devuelve 400 si is_active no es un booleano (%p)',
      async (invalidBool) => {
        const res = await request(app).post('/api/devices').send({
          name: `equipo-${String(invalidBool)}`,
          type: 'other',
          is_active: invalidBool,
        });
        expectErrorResponse(res, 400);
      }
    );
  });

  describe('PUT /api/devices/:id', () => {
    it('devuelve 200 al actualizar, pone opcionales no enviados en null y no cambia id ni created_at', async () => {
      const created = await request(app).post('/api/devices').send({
        name: 'equipo-original',
        type: 'server',
        location: 'Despacho',
        ip_address: '192.168.1.50',
        is_active: true,
      });

      const res = await request(app)
        .put(`/api/devices/${created.body.id}`)
        .send({
          id: 9999,
          created_at: '2000-01-01 00:00:00',
          name: 'equipo-editado',
          type: 'nas',
          is_active: false,
        });

      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        id: created.body.id,
        name: 'equipo-editado',
        type: 'nas',
        location: null,
        ip_address: null,
        is_active: false,
        created_at: created.body.created_at,
      });
    });

    it('devuelve 200 al hacer PUT sin is_active y aplica su valor por defecto (true)', async () => {
      const created = await request(app).post('/api/devices').send({
        name: 'equipo-inactivo',
        type: 'server',
        is_active: false,
      });

      const res = await request(app)
        .put(`/api/devices/${created.body.id}`)
        .send({
          name: 'equipo-reactivado',
          type: 'server',
        });

      expect(res.status).toBe(200);
      expect(res.body.is_active).toBe(true);
    });

    it('devuelve 200 al hacer PUT manteniendo su propio name', async () => {
      const created = await request(app).post('/api/devices').send({
        name: 'mismo-nombre',
        type: 'router',
      });

      const res = await request(app)
        .put(`/api/devices/${created.body.id}`)
        .send({
          name: 'mismo-nombre',
          type: 'switch',
        });

      expect(res.status).toBe(200);
      expect(res.body.name).toBe('mismo-nombre');
      expect(res.body.type).toBe('switch');
    });

    it('devuelve 409 al hacer PUT con el name de otro dispositivo', async () => {
      await request(app).post('/api/devices').send({
        name: 'equipo-uno',
        type: 'server',
      });
      const second = await request(app).post('/api/devices').send({
        name: 'equipo-dos',
        type: 'nas',
      });

      const res = await request(app)
        .put(`/api/devices/${second.body.id}`)
        .send({
          name: 'equipo-uno',
          type: 'nas',
        });

      expectErrorResponse(res, 409);
    });

    it.each(['0', '-1', 'abc'])(
      'devuelve 400 si el id no es válido (%s)',
      async (invalidId) => {
        const res = await request(app)
          .put(`/api/devices/${invalidId}`)
          .send({ name: 'test', type: 'server' });
        expectErrorResponse(res, 400);
      }
    );

    it('devuelve 404 si el dispositivo no existe', async () => {
      const res = await request(app).put('/api/devices/9999').send({
        name: 'no-existe',
        type: 'server',
      });
      expectErrorResponse(res, 404);
    });

    it('devuelve 400 en PUT si el body está vacío o no es un objeto', async () => {
      const created = await request(app).post('/api/devices').send({
        name: 'equipo-valido',
        type: 'server',
      });

      const emptyRes = await request(app)
        .put(`/api/devices/${created.body.id}`)
        .send({});
      expectErrorResponse(emptyRes, 400);

      const arrayRes = await request(app)
        .put(`/api/devices/${created.body.id}`)
        .send(['server']);
      expectErrorResponse(arrayRes, 400);
    });

    it('devuelve 400 en PUT si faltan campos obligatorios o type no está permitido', async () => {
      const created = await request(app).post('/api/devices').send({
        name: 'equipo-valido',
        type: 'server',
      });

      const noName = await request(app)
        .put(`/api/devices/${created.body.id}`)
        .send({ type: 'server' });
      expectErrorResponse(noName, 400);

      const noType = await request(app)
        .put(`/api/devices/${created.body.id}`)
        .send({ name: 'equipo-valido' });
      expectErrorResponse(noType, 400);

      const badType = await request(app)
        .put(`/api/devices/${created.body.id}`)
        .send({ name: 'equipo-valido', type: 'invalido' });
      expectErrorResponse(badType, 400);
    });

    it('devuelve 400 en PUT si los campos tienen un tipo incorrecto', async () => {
      const created = await request(app).post('/api/devices').send({
        name: 'equipo-valido',
        type: 'server',
      });

      const badName = await request(app)
        .put(`/api/devices/${created.body.id}`)
        .send({ name: 123, type: 'server' });
      expectErrorResponse(badName, 400);

      const badLocation = await request(app)
        .put(`/api/devices/${created.body.id}`)
        .send({ name: 'equipo-valido', type: 'server', location: 99 });
      expectErrorResponse(badLocation, 400);
    });

    it.each([1, 0, 'true', 'false'])(
      'devuelve 400 en PUT si is_active no es un booleano (%p)',
      async (invalidBool) => {
        const created = await request(app).post('/api/devices').send({
          name: 'equipo-valido',
          type: 'server',
        });

        const res = await request(app)
          .put(`/api/devices/${created.body.id}`)
          .send({
            name: 'equipo-valido',
            type: 'server',
            is_active: invalidBool,
          });
        expectErrorResponse(res, 400);
      }
    );
  });

  describe('DELETE /api/devices/:id', () => {
    it('devuelve 204 sin cuerpo y luego GET por id devuelve 404', async () => {
      const created = await request(app).post('/api/devices').send({
        name: 'equipo-borrar',
        type: 'other',
      });

      const deleteRes = await request(app).delete(`/api/devices/${created.body.id}`);
      expect(deleteRes.status).toBe(204);
      expect(deleteRes.text).toBe('');

      const getRes = await request(app).get(`/api/devices/${created.body.id}`);
      expectErrorResponse(getRes, 404);
    });

    it.each(['0', '-1', 'abc'])(
      'devuelve 400 si el id no es válido (%s)',
      async (invalidId) => {
        const res = await request(app).delete(`/api/devices/${invalidId}`);
        expectErrorResponse(res, 400);
      }
    );

    it('devuelve 404 si el dispositivo no existe', async () => {
      const res = await request(app).delete('/api/devices/9999');
      expectErrorResponse(res, 404);
    });
  });

  describe('Borrado en cascada', () => {
    it('al borrar un dispositivo se borran también sus servicios y mantenimientos', async () => {
      const deviceRes = await request(app).post('/api/devices').send({
        name: 'servidor-cascada',
        type: 'server',
      });
      const deviceId = deviceRes.body.id;

      const serviceRes = await request(app).post('/api/services').send({
        device_id: deviceId,
        name: 'Nginx',
        port: 80,
      });
      const maintenanceRes = await request(app).post('/api/maintenances').send({
        device_id: deviceId,
        type: 'cleaning',
        description: 'Limpieza de ventiladores',
        maintenance_date: '2026-03-15',
      });

      const deleteRes = await request(app).delete(`/api/devices/${deviceId}`);
      expect(deleteRes.status).toBe(204);

      const getService = await request(app).get(`/api/services/${serviceRes.body.id}`);
      expectErrorResponse(getService, 404);

      const getMaintenance = await request(app).get(
        `/api/maintenances/${maintenanceRes.body.id}`
      );
      expectErrorResponse(getMaintenance, 404);

      const servicesList = await request(app).get('/api/services');
      expect(servicesList.status).toBe(200);
      expect(servicesList.body).toEqual([]);

      const maintenancesList = await request(app).get('/api/maintenances');
      expect(maintenancesList.status).toBe(200);
      expect(maintenancesList.body).toEqual([]);
    });
  });
});
```

#### [tests/services.test.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/tests/services.test.js)
```javascript
const request = require('supertest');
const app = require('../src/app');
const {
  setupDatabase,
  clearDatabase,
  closeDatabase,
  expectErrorResponse,
} = require('./helpers');

beforeAll(async () => {
  await setupDatabase();
});

beforeEach(async () => {
  await clearDatabase();
});

afterAll(async () => {
  await closeDatabase();
});

// Crea un dispositivo auxiliar para las pruebas que necesitan device_id válido
async function createTestDevice(name = 'servidor-base') {
  const res = await request(app).post('/api/devices').send({
    name,
    type: 'server',
  });
  return res.body;
}

describe('API de servicios (/api/services)', () => {
  describe('GET /api/services', () => {
    it('devuelve 200 con una lista vacía si no hay servicios', async () => {
      const res = await request(app).get('/api/services');

      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    it('devuelve 200 con todos los servicios y permite filtrar por ?device_id=', async () => {
      const device1 = await createTestDevice('equipo-1');
      const device2 = await createTestDevice('equipo-2');

      await request(app).post('/api/services').send({
        device_id: device1.id,
        name: 'SSH',
        port: 22,
      });
      await request(app).post('/api/services').send({
        device_id: device2.id,
        name: 'Docker',
        is_running: false,
      });

      const allRes = await request(app).get('/api/services');
      expect(allRes.status).toBe(200);
      expect(allRes.body).toHaveLength(2);

      const filteredRes = await request(app).get(`/api/services?device_id=${device1.id}`);
      expect(filteredRes.status).toBe(200);
      expect(filteredRes.body).toHaveLength(1);
      expect(filteredRes.body[0].name).toBe('SSH');
      expect(filteredRes.body[0].device_id).toBe(device1.id);
    });

    it.each(['abc', '1.5'])(
      'devuelve 400 si el filtro ?device_id= no es un entero (?device_id=%s)',
      async (invalidQuery) => {
        const res = await request(app).get(`/api/services?device_id=${invalidQuery}`);
        expectErrorResponse(res, 400);
      }
    );

    it('devuelve 200 con lista vacía si el filtro es ?device_id=0', async () => {
      const device = await createTestDevice('equipo-con-servicio');
      await request(app).post('/api/services').send({
        device_id: device.id,
        name: 'SSH',
      });

      const res = await request(app).get('/api/services?device_id=0');

      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });
  });

  describe('GET /api/services/:id', () => {
    it('devuelve 200 con el servicio solicitado', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/services').send({
        device_id: device.id,
        name: 'Jellyfin',
        port: 8096,
        description: 'Servidor multimedia',
      });

      const res = await request(app).get(`/api/services/${created.body.id}`);

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({
        id: created.body.id,
        device_id: device.id,
        name: 'Jellyfin',
        port: 8096,
        description: 'Servidor multimedia',
        is_running: true,
      });
      expect(res.body.created_at).toBeDefined();
    });

    it.each(['0', '-1', 'abc'])(
      'devuelve 400 si el id no es válido (%s)',
      async (invalidId) => {
        const res = await request(app).get(`/api/services/${invalidId}`);
        expectErrorResponse(res, 400);
      }
    );

    it('devuelve 404 si el servicio no existe', async () => {
      const res = await request(app).get('/api/services/9999');
      expectErrorResponse(res, 404);
    });
  });

  describe('POST /api/services', () => {
    it('devuelve 201 al crear un servicio con valores por defecto y port sin enviar', async () => {
      const device = await createTestDevice();

      const res = await request(app).post('/api/services').send({
        device_id: device.id,
        name: 'Pi-hole',
      });

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        id: expect.any(Number),
        device_id: device.id,
        name: 'Pi-hole',
        port: null,
        description: null,
        is_running: true,
      });
      expect(typeof res.body.is_running).toBe('boolean');
      expect(res.body.created_at).toBeDefined();
    });

    it('devuelve 201 cuando port es null y is_running es false', async () => {
      const device = await createTestDevice();

      const res = await request(app).post('/api/services').send({
        device_id: device.id,
        name: 'WireGuard',
        port: null,
        is_running: false,
      });

      expect(res.status).toBe(201);
      expect(res.body.port).toBeNull();
      expect(res.body.is_running).toBe(false);
      expect(typeof res.body.is_running).toBe('boolean');
    });

    it.each([1, 8080, 65535])(
      'devuelve 201 cuando port es un entero válido en rango (%p)',
      async (validPort) => {
        const device = await createTestDevice();

        const res = await request(app).post('/api/services').send({
          device_id: device.id,
          name: `Servicio-${validPort}`,
          port: validPort,
        });

        expect(res.status).toBe(201);
        expect(res.body.port).toBe(validPort);
      }
    );

    it.each([0, 70000, '80', 1.5])(
      'devuelve 400 si port está fuera de rango o no es un entero (%p)',
      async (invalidPort) => {
        const device = await createTestDevice();

        const res = await request(app).post('/api/services').send({
          device_id: device.id,
          name: 'Servicio-puerto-malo',
          port: invalidPort,
        });
        expectErrorResponse(res, 400);
      }
    );

    it('devuelve 400 si device_id no existe o viene como texto', async () => {
      const notFoundDevice = await request(app).post('/api/services').send({
        device_id: 9999,
        name: 'Sin dispositivo',
      });
      expectErrorResponse(notFoundDevice, 400);

      const textDeviceId = await request(app).post('/api/services').send({
        device_id: '1',
        name: 'Device como texto',
      });
      expectErrorResponse(textDeviceId, 400);
    });

    it('devuelve 400 si el body está vacío, no es objeto o faltan campos obligatorios', async () => {
      const device = await createTestDevice();

      expectErrorResponse(await request(app).post('/api/services').send({}), 400);
      expectErrorResponse(await request(app).post('/api/services').send([]), 400);

      const missingName = await request(app).post('/api/services').send({
        device_id: device.id,
      });
      expectErrorResponse(missingName, 400);

      const missingDeviceId = await request(app).post('/api/services').send({
        name: 'Sin device_id',
      });
      expectErrorResponse(missingDeviceId, 400);
    });

    it('devuelve 400 si los campos tienen un tipo incorrecto', async () => {
      const device = await createTestDevice();

      const badName = await request(app).post('/api/services').send({
        device_id: device.id,
        name: 1234,
      });
      expectErrorResponse(badName, 400);

      const badDescription = await request(app).post('/api/services').send({
        device_id: device.id,
        name: 'Nginx',
        description: 99,
      });
      expectErrorResponse(badDescription, 400);
    });

    it.each([1, 0, 'true', 'false'])(
      'devuelve 400 si is_running no es un booleano (%p)',
      async (invalidBool) => {
        const device = await createTestDevice();

        const res = await request(app).post('/api/services').send({
          device_id: device.id,
          name: 'Nginx',
          is_running: invalidBool,
        });
        expectErrorResponse(res, 400);
      }
    );
  });

  describe('PUT /api/services/:id', () => {
    it('devuelve 200 al actualizar, deja opcionales no enviados en null y no cambia id ni created_at', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/services').send({
        device_id: device.id,
        name: 'Grafana',
        port: 3000,
        description: 'Monitorización',
        is_running: true,
      });

      const res = await request(app)
        .put(`/api/services/${created.body.id}`)
        .send({
          id: 9999,
          created_at: '2000-01-01 00:00:00',
          device_id: device.id,
          name: 'Grafana-v2',
          is_running: false,
        });

      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        id: created.body.id,
        device_id: device.id,
        name: 'Grafana-v2',
        port: null,
        description: null,
        is_running: false,
        created_at: created.body.created_at,
      });
    });

    it('devuelve 200 al hacer PUT sin is_running y aplica su valor por defecto (true)', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/services').send({
        device_id: device.id,
        name: 'Redis',
        is_running: false,
      });

      const res = await request(app)
        .put(`/api/services/${created.body.id}`)
        .send({
          device_id: device.id,
          name: 'Redis',
        });

      expect(res.status).toBe(200);
      expect(res.body.is_running).toBe(true);
    });

    it('devuelve 200 al cambiar device_id a otro dispositivo existente', async () => {
      const device1 = await createTestDevice('equipo-origen');
      const device2 = await createTestDevice('equipo-destino');
      const created = await request(app).post('/api/services').send({
        device_id: device1.id,
        name: 'PostgreSQL',
        port: 5432,
      });

      const res = await request(app)
        .put(`/api/services/${created.body.id}`)
        .send({
          device_id: device2.id,
          name: 'PostgreSQL',
          port: 5432,
        });

      expect(res.status).toBe(200);
      expect(res.body.device_id).toBe(device2.id);
    });

    it('devuelve 400 si en PUT el device_id no existe o es texto', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/services').send({
        device_id: device.id,
        name: 'Samba',
      });

      const missingDevice = await request(app)
        .put(`/api/services/${created.body.id}`)
        .send({
          device_id: 9999,
          name: 'Samba',
        });
      expectErrorResponse(missingDevice, 400);

      const textDevice = await request(app)
        .put(`/api/services/${created.body.id}`)
        .send({
          device_id: '1',
          name: 'Samba',
        });
      expectErrorResponse(textDevice, 400);
    });

    it('devuelve 400 en PUT si el body está vacío o no es un objeto', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/services').send({
        device_id: device.id,
        name: 'Samba',
      });

      expectErrorResponse(
        await request(app).put(`/api/services/${created.body.id}`).send({}),
        400
      );
      expectErrorResponse(
        await request(app).put(`/api/services/${created.body.id}`).send([]),
        400
      );
    });

    it('devuelve 400 en PUT si faltan campos obligatorios o tienen tipo incorrecto', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/services').send({
        device_id: device.id,
        name: 'Samba',
      });

      const missingName = await request(app)
        .put(`/api/services/${created.body.id}`)
        .send({ device_id: device.id });
      expectErrorResponse(missingName, 400);

      const missingDeviceId = await request(app)
        .put(`/api/services/${created.body.id}`)
        .send({ name: 'Samba' });
      expectErrorResponse(missingDeviceId, 400);

      const badName = await request(app)
        .put(`/api/services/${created.body.id}`)
        .send({ device_id: device.id, name: 123 });
      expectErrorResponse(badName, 400);

      const badDescription = await request(app)
        .put(`/api/services/${created.body.id}`)
        .send({ device_id: device.id, name: 'Samba', description: true });
      expectErrorResponse(badDescription, 400);
    });

    it.each([0, 70000, '80', 1.5])(
      'devuelve 400 en PUT si port es inválido (%p)',
      async (invalidPort) => {
        const device = await createTestDevice();
        const created = await request(app).post('/api/services').send({
          device_id: device.id,
          name: 'Samba',
        });

        const res = await request(app)
          .put(`/api/services/${created.body.id}`)
          .send({
            device_id: device.id,
            name: 'Samba',
            port: invalidPort,
          });
        expectErrorResponse(res, 400);
      }
    );

    it.each([1, 0, 'true', 'false'])(
      'devuelve 400 en PUT si is_running no es un booleano (%p)',
      async (invalidBool) => {
        const device = await createTestDevice();
        const created = await request(app).post('/api/services').send({
          device_id: device.id,
          name: 'Samba',
        });

        const res = await request(app)
          .put(`/api/services/${created.body.id}`)
          .send({
            device_id: device.id,
            name: 'Samba',
            is_running: invalidBool,
          });
        expectErrorResponse(res, 400);
      }
    );

    it.each(['0', '-1', 'abc'])(
      'devuelve 400 si el id no es válido (%s)',
      async (invalidId) => {
        const device = await createTestDevice();

        const res = await request(app)
          .put(`/api/services/${invalidId}`)
          .send({ device_id: device.id, name: 'Test' });
        expectErrorResponse(res, 400);
      }
    );

    it('devuelve 404 si el servicio no existe', async () => {
      const device = await createTestDevice();
      const res = await request(app).put('/api/services/9999').send({
        device_id: device.id,
        name: 'No existe',
      });
      expectErrorResponse(res, 404);
    });
  });

  describe('DELETE /api/services/:id', () => {
    it('devuelve 204 sin cuerpo y luego GET por id devuelve 404', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/services').send({
        device_id: device.id,
        name: 'Servicio temporal',
      });

      const deleteRes = await request(app).delete(`/api/services/${created.body.id}`);
      expect(deleteRes.status).toBe(204);
      expect(deleteRes.text).toBe('');

      const getRes = await request(app).get(`/api/services/${created.body.id}`);
      expectErrorResponse(getRes, 404);
    });

    it.each(['0', '-1', 'abc'])(
      'devuelve 400 si el id no es válido (%s)',
      async (invalidId) => {
        const res = await request(app).delete(`/api/services/${invalidId}`);
        expectErrorResponse(res, 400);
      }
    );

    it('devuelve 404 si el servicio no existe', async () => {
      const res = await request(app).delete('/api/services/9999');
      expectErrorResponse(res, 404);
    });
  });
});
```

#### [tests/maintenances.test.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/tests/maintenances.test.js)
```javascript
const request = require('supertest');
const app = require('../src/app');
const {
  setupDatabase,
  clearDatabase,
  closeDatabase,
  expectErrorResponse,
} = require('./helpers');

beforeAll(async () => {
  await setupDatabase();
});

beforeEach(async () => {
  await clearDatabase();
});

afterAll(async () => {
  await closeDatabase();
});

// Crea un dispositivo auxiliar para las pruebas que necesitan device_id válido
async function createTestDevice(name = 'servidor-base') {
  const res = await request(app).post('/api/devices').send({
    name,
    type: 'server',
  });
  return res.body;
}

describe('API de mantenimientos (/api/maintenances)', () => {
  describe('GET /api/maintenances', () => {
    it('devuelve 200 con una lista vacía si no hay mantenimientos', async () => {
      const res = await request(app).get('/api/maintenances');

      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    it('devuelve 200 con todos los mantenimientos y permite filtrar por ?device_id=', async () => {
      const device1 = await createTestDevice('equipo-1');
      const device2 = await createTestDevice('equipo-2');

      await request(app).post('/api/maintenances').send({
        device_id: device1.id,
        type: 'update',
        description: 'Actualizar sistema operativo',
        maintenance_date: '2026-03-01',
      });
      await request(app).post('/api/maintenances').send({
        device_id: device2.id,
        type: 'backup',
        description: 'Copia mensual',
        maintenance_date: '2026-03-05',
        is_done: true,
      });

      const allRes = await request(app).get('/api/maintenances');
      expect(allRes.status).toBe(200);
      expect(allRes.body).toHaveLength(2);

      const filteredRes = await request(app).get(
        `/api/maintenances?device_id=${device1.id}`
      );
      expect(filteredRes.status).toBe(200);
      expect(filteredRes.body).toHaveLength(1);
      expect(filteredRes.body[0].description).toBe('Actualizar sistema operativo');
      expect(filteredRes.body[0].device_id).toBe(device1.id);
    });

    it.each(['abc', '1.5'])(
      'devuelve 400 si el filtro ?device_id= no es un entero (?device_id=%s)',
      async (invalidQuery) => {
        const res = await request(app).get(`/api/maintenances?device_id=${invalidQuery}`);
        expectErrorResponse(res, 400);
      }
    );

    it('devuelve 200 con lista vacía si el filtro es ?device_id=0', async () => {
      const device = await createTestDevice('equipo-con-mantenimiento');
      await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'update',
        description: 'Parche de seguridad',
        maintenance_date: '2026-03-01',
      });

      const res = await request(app).get('/api/maintenances?device_id=0');

      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });
  });

  describe('GET /api/maintenances/:id', () => {
    it('devuelve 200 con el mantenimiento solicitado', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'cleaning',
        description: 'Limpiar filtros',
        maintenance_date: '2026-04-10',
      });

      const res = await request(app).get(`/api/maintenances/${created.body.id}`);

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({
        id: created.body.id,
        device_id: device.id,
        type: 'cleaning',
        description: 'Limpiar filtros',
        maintenance_date: '2026-04-10',
        is_done: false,
      });
      expect(res.body.created_at).toBeDefined();
    });

    it.each(['0', '-1', 'abc'])(
      'devuelve 400 si el id no es válido (%s)',
      async (invalidId) => {
        const res = await request(app).get(`/api/maintenances/${invalidId}`);
        expectErrorResponse(res, 400);
      }
    );

    it('devuelve 404 si el mantenimiento no existe', async () => {
      const res = await request(app).get('/api/maintenances/9999');
      expectErrorResponse(res, 404);
    });
  });

  describe('POST /api/maintenances', () => {
    it('devuelve 201 al crear un mantenimiento con is_done por defecto en false', async () => {
      const device = await createTestDevice();

      const res = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'repair',
        description: 'Cambiar disco duro',
        maintenance_date: '2026-05-20',
      });

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        id: expect.any(Number),
        device_id: device.id,
        type: 'repair',
        description: 'Cambiar disco duro',
        maintenance_date: '2026-05-20',
        is_done: false,
      });
      expect(typeof res.body.is_done).toBe('boolean');
      expect(res.body.created_at).toBeDefined();
    });

    it('devuelve 201 respetando is_done cuando se envía como true', async () => {
      const device = await createTestDevice();

      const res = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'other',
        description: 'Revisar cables',
        maintenance_date: '2026-06-01',
        is_done: true,
      });

      expect(res.status).toBe(201);
      expect(res.body.is_done).toBe(true);
      expect(typeof res.body.is_done).toBe('boolean');
    });

    it.each(['15-03-2026', '2026/03/15', '2026-3-1', 'no-fecha', '2026-02-30'])(
      'devuelve 400 si maintenance_date es incorrecta o imposible (%s)',
      async (badDate) => {
        const device = await createTestDevice();

        const res = await request(app).post('/api/maintenances').send({
          device_id: device.id,
          type: 'update',
          description: 'Prueba fecha',
          maintenance_date: badDate,
        });
        expectErrorResponse(res, 400);
      }
    );

    it('devuelve 400 si device_id no existe o viene como texto', async () => {
      const notFoundDevice = await request(app).post('/api/maintenances').send({
        device_id: 9999,
        type: 'update',
        description: 'Sin dispositivo',
        maintenance_date: '2026-03-10',
      });
      expectErrorResponse(notFoundDevice, 400);

      const textDeviceId = await request(app).post('/api/maintenances').send({
        device_id: '1',
        type: 'update',
        description: 'Device como texto',
        maintenance_date: '2026-03-10',
      });
      expectErrorResponse(textDeviceId, 400);
    });

    it('devuelve 400 si el body está vacío, no es objeto o faltan campos obligatorios', async () => {
      const device = await createTestDevice();

      expectErrorResponse(await request(app).post('/api/maintenances').send({}), 400);
      expectErrorResponse(await request(app).post('/api/maintenances').send([]), 400);

      const missingDescription = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'update',
        maintenance_date: '2026-03-10',
      });
      expectErrorResponse(missingDescription, 400);

      const missingDate = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'update',
        description: 'Sin fecha',
      });
      expectErrorResponse(missingDate, 400);
    });

    it('devuelve 400 si type no está permitido o los tipos son incorrectos', async () => {
      const device = await createTestDevice();

      const badType = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'upgrade',
        description: 'Tipo no permitido',
        maintenance_date: '2026-03-10',
      });
      expectErrorResponse(badType, 400);

      const badDescriptionType = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'update',
        description: 123,
        maintenance_date: '2026-03-10',
      });
      expectErrorResponse(badDescriptionType, 400);
    });

    it.each([1, 0, 'true', 'false'])(
      'devuelve 400 si is_done no es un booleano (%p)',
      async (invalidBool) => {
        const device = await createTestDevice();

        const res = await request(app).post('/api/maintenances').send({
          device_id: device.id,
          type: 'update',
          description: 'Booleano inválido',
          maintenance_date: '2026-03-10',
          is_done: invalidBool,
        });
        expectErrorResponse(res, 400);
      }
    );
  });

  describe('PUT /api/maintenances/:id', () => {
    it('devuelve 200 al actualizar, aplica is_done por defecto si no se envía y no cambia id ni created_at', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'backup',
        description: 'Copia inicial',
        maintenance_date: '2026-03-01',
        is_done: true,
      });

      const res = await request(app)
        .put(`/api/maintenances/${created.body.id}`)
        .send({
          id: 9999,
          created_at: '2000-01-01 00:00:00',
          device_id: device.id,
          type: 'repair',
          description: 'Copia y revisión',
          maintenance_date: '2026-03-02',
        });

      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        id: created.body.id,
        device_id: device.id,
        type: 'repair',
        description: 'Copia y revisión',
        maintenance_date: '2026-03-02',
        is_done: false,
        created_at: created.body.created_at,
      });
    });

    it('devuelve 200 al cambiar device_id a otro dispositivo existente', async () => {
      const device1 = await createTestDevice('equipo-origen');
      const device2 = await createTestDevice('equipo-destino');
      const created = await request(app).post('/api/maintenances').send({
        device_id: device1.id,
        type: 'cleaning',
        description: 'Cambio de equipo',
        maintenance_date: '2026-03-10',
      });

      const res = await request(app)
        .put(`/api/maintenances/${created.body.id}`)
        .send({
          device_id: device2.id,
          type: 'cleaning',
          description: 'Cambio de equipo',
          maintenance_date: '2026-03-10',
        });

      expect(res.status).toBe(200);
      expect(res.body.device_id).toBe(device2.id);
    });

    it('devuelve 400 si en PUT el device_id no existe o es texto', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'update',
        description: 'Parche',
        maintenance_date: '2026-03-10',
      });

      const missingDevice = await request(app)
        .put(`/api/maintenances/${created.body.id}`)
        .send({
          device_id: 9999,
          type: 'update',
          description: 'Parche',
          maintenance_date: '2026-03-10',
        });
      expectErrorResponse(missingDevice, 400);

      const textDevice = await request(app)
        .put(`/api/maintenances/${created.body.id}`)
        .send({
          device_id: '1',
          type: 'update',
          description: 'Parche',
          maintenance_date: '2026-03-10',
        });
      expectErrorResponse(textDevice, 400);
    });

    it('devuelve 400 en PUT si el body está vacío o no es un objeto', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'update',
        description: 'Parche',
        maintenance_date: '2026-03-10',
      });

      expectErrorResponse(
        await request(app).put(`/api/maintenances/${created.body.id}`).send({}),
        400
      );
      expectErrorResponse(
        await request(app).put(`/api/maintenances/${created.body.id}`).send([]),
        400
      );
    });

    it('devuelve 400 en PUT si faltan campos obligatorios, type no está permitido o tipos son incorrectos', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'update',
        description: 'Parche',
        maintenance_date: '2026-03-10',
      });

      const missingDescription = await request(app)
        .put(`/api/maintenances/${created.body.id}`)
        .send({
          device_id: device.id,
          type: 'update',
          maintenance_date: '2026-03-10',
        });
      expectErrorResponse(missingDescription, 400);

      const missingDate = await request(app)
        .put(`/api/maintenances/${created.body.id}`)
        .send({
          device_id: device.id,
          type: 'update',
          description: 'Parche',
        });
      expectErrorResponse(missingDate, 400);

      const badType = await request(app)
        .put(`/api/maintenances/${created.body.id}`)
        .send({
          device_id: device.id,
          type: 'upgrade',
          description: 'Parche',
          maintenance_date: '2026-03-10',
        });
      expectErrorResponse(badType, 400);

      const badDescription = await request(app)
        .put(`/api/maintenances/${created.body.id}`)
        .send({
          device_id: device.id,
          type: 'update',
          description: 123,
          maintenance_date: '2026-03-10',
        });
      expectErrorResponse(badDescription, 400);
    });

    it.each(['15-03-2026', '2026/03/15', '2026-3-1', 'no-fecha', '2026-02-30'])(
      'devuelve 400 en PUT si maintenance_date es incorrecta o imposible (%s)',
      async (badDate) => {
        const device = await createTestDevice();
        const created = await request(app).post('/api/maintenances').send({
          device_id: device.id,
          type: 'update',
          description: 'Parche',
          maintenance_date: '2026-03-10',
        });

        const res = await request(app)
          .put(`/api/maintenances/${created.body.id}`)
          .send({
            device_id: device.id,
            type: 'update',
            description: 'Parche',
            maintenance_date: badDate,
          });
        expectErrorResponse(res, 400);
      }
    );

    it.each([1, 0, 'true', 'false'])(
      'devuelve 400 en PUT si is_done no es un booleano (%p)',
      async (invalidBool) => {
        const device = await createTestDevice();
        const created = await request(app).post('/api/maintenances').send({
          device_id: device.id,
          type: 'update',
          description: 'Parche',
          maintenance_date: '2026-03-10',
        });

        const res = await request(app)
          .put(`/api/maintenances/${created.body.id}`)
          .send({
            device_id: device.id,
            type: 'update',
            description: 'Parche',
            maintenance_date: '2026-03-10',
            is_done: invalidBool,
          });
        expectErrorResponse(res, 400);
      }
    );

    it.each(['0', '-1', 'abc'])(
      'devuelve 400 si el id no es válido (%s)',
      async (invalidId) => {
        const device = await createTestDevice();

        const res = await request(app)
          .put(`/api/maintenances/${invalidId}`)
          .send({
            device_id: device.id,
            type: 'update',
            description: 'Test',
            maintenance_date: '2026-03-10',
          });
        expectErrorResponse(res, 400);
      }
    );

    it('devuelve 404 si el mantenimiento no existe', async () => {
      const device = await createTestDevice();
      const res = await request(app).put('/api/maintenances/9999').send({
        device_id: device.id,
        type: 'update',
        description: 'No existe',
        maintenance_date: '2026-03-10',
      });
      expectErrorResponse(res, 404);
    });
  });

  describe('DELETE /api/maintenances/:id', () => {
    it('devuelve 204 sin cuerpo y luego GET por id devuelve 404', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'other',
        description: 'Tarea temporal',
        maintenance_date: '2026-03-10',
      });

      const deleteRes = await request(app).delete(`/api/maintenances/${created.body.id}`);
      expect(deleteRes.status).toBe(204);
      expect(deleteRes.text).toBe('');

      const getRes = await request(app).get(`/api/maintenances/${created.body.id}`);
      expectErrorResponse(getRes, 404);
    });

    it.each(['0', '-1', 'abc'])(
      'devuelve 400 si el id no es válido (%s)',
      async (invalidId) => {
        const res = await request(app).delete(`/api/maintenances/${invalidId}`);
        expectErrorResponse(res, 400);
      }
    );

    it('devuelve 404 si el mantenimiento no existe', async () => {
      const res = await request(app).delete('/api/maintenances/9999');
      expectErrorResponse(res, 404);
    });
  });
});
```

---

### 4. Cambios en `src/` y ejecuciones
- **Cambios en `src/`**: ninguno.
- **Ejecuciones con fallos**: ninguna; las 137 pruebas pasaron a la primera.
- **Número de pruebas**: antes **65**, después **137**.

#### Salida completa de la última ejecución (`npm test -- --verbose`)
```text

> sos@1.0.0 test
> jest --verbose

PASS tests/services.test.js
  API de servicios (/api/services)
    GET /api/services
      ✓ devuelve 200 con una lista vacía si no hay servicios (33 ms)
      ✓ devuelve 200 con todos los servicios y permite filtrar por ?device_id= (35 ms)
      ✓ devuelve 400 si el filtro ?device_id= no es un entero (?device_id=abc) (5 ms)
      ✓ devuelve 400 si el filtro ?device_id= no es un entero (?device_id=1.5) (6 ms)
      ✓ devuelve 200 con lista vacía si el filtro es ?device_id=0 (11 ms)
    GET /api/services/:id
      ✓ devuelve 200 con el servicio solicitado (9 ms)
      ✓ devuelve 400 si el id no es válido (0) (4 ms)
      ✓ devuelve 400 si el id no es válido (-1) (3 ms)
      ✓ devuelve 400 si el id no es válido (abc) (3 ms)
      ✓ devuelve 404 si el servicio no existe (3 ms)
    POST /api/services
      ✓ devuelve 201 al crear un servicio con valores por defecto y port sin enviar (7 ms)
      ✓ devuelve 201 cuando port es null y is_running es false (7 ms)
      ✓ devuelve 201 cuando port es un entero válido en rango (1) (6 ms)
      ✓ devuelve 201 cuando port es un entero válido en rango (8080) (5 ms)
      ✓ devuelve 201 cuando port es un entero válido en rango (65535) (6 ms)
      ✓ devuelve 400 si port está fuera de rango o no es un entero (0) (6 ms)
      ✓ devuelve 400 si port está fuera de rango o no es un entero (70000) (8 ms)
      ✓ devuelve 400 si port está fuera de rango o no es un entero ("80") (6 ms)
      ✓ devuelve 400 si port está fuera de rango o no es un entero (1.5) (5 ms)
      ✓ devuelve 400 si device_id no existe o viene como texto (6 ms)
      ✓ devuelve 400 si el body está vacío, no es objeto o faltan campos obligatorios (10 ms)
      ✓ devuelve 400 si los campos tienen un tipo incorrecto (6 ms)
      ✓ devuelve 400 si is_running no es un booleano (1) (4 ms)
      ✓ devuelve 400 si is_running no es un booleano (0) (5 ms)
      ✓ devuelve 400 si is_running no es un booleano ("true") (5 ms)
      ✓ devuelve 400 si is_running no es un booleano ("false") (5 ms)
    PUT /api/services/:id
      ✓ devuelve 200 al actualizar, deja opcionales no enviados en null y no cambia id ni created_at (12 ms)
      ✓ devuelve 200 al hacer PUT sin is_running y aplica su valor por defecto (true) (10 ms)
      ✓ devuelve 200 al cambiar device_id a otro dispositivo existente (11 ms)
      ✓ devuelve 400 si en PUT el device_id no existe o es texto (10 ms)
      ✓ devuelve 400 en PUT si el body está vacío o no es un objeto (10 ms)
      ✓ devuelve 400 en PUT si faltan campos obligatorios o tienen tipo incorrecto (17 ms)
      ✓ devuelve 400 en PUT si port es inválido (0) (8 ms)
      ✓ devuelve 400 en PUT si port es inválido (70000) (7 ms)
      ✓ devuelve 400 en PUT si port es inválido ("80") (8 ms)
      ✓ devuelve 400 en PUT si port es inválido (1.5) (8 ms)
      ✓ devuelve 400 en PUT si is_running no es un booleano (1) (8 ms)
      ✓ devuelve 400 en PUT si is_running no es un booleano (0) (8 ms)
      ✓ devuelve 400 en PUT si is_running no es un booleano ("true") (7 ms)
      ✓ devuelve 400 en PUT si is_running no es un booleano ("false") (8 ms)
      ✓ devuelve 400 si el id no es válido (0) (6 ms)
      ✓ devuelve 400 si el id no es válido (-1) (4 ms)
      ✓ devuelve 400 si el id no es válido (abc) (4 ms)
      ✓ devuelve 404 si el servicio no existe (5 ms)
    DELETE /api/services/:id
      ✓ devuelve 204 sin cuerpo y luego GET por id devuelve 404 (10 ms)
      ✓ devuelve 400 si el id no es válido (0) (2 ms)
      ✓ devuelve 400 si el id no es válido (-1) (2 ms)
      ✓ devuelve 400 si el id no es válido (abc) (2 ms)
      ✓ devuelve 404 si el servicio no existe (4 ms)

PASS tests/devices.test.js
  API de dispositivos (/api/devices)
    GET /api/devices
      ✓ devuelve 200 con una lista vacía si no hay dispositivos (5 ms)
      ✓ devuelve 200 con la lista de dispositivos creados (13 ms)
    GET /api/devices/:id
      ✓ devuelve 200 con el dispositivo solicitado (6 ms)
      ✓ devuelve 400 si el id no es válido (0) (3 ms)
      ✓ devuelve 400 si el id no es válido (-1) (3 ms)
      ✓ devuelve 400 si el id no es válido (abc) (3 ms)
      ✓ devuelve 404 si el dispositivo no existe (3 ms)
    POST /api/devices
      ✓ devuelve 201 al crear un dispositivo con valores por defecto y booleanos (4 ms)
      ✓ devuelve 201 respetando is_active cuando se envía como false (4 ms)
      ✓ devuelve 409 si ya existe un dispositivo con el mismo name (6 ms)
      ✓ devuelve 400 si el body está vacío o no es un objeto (5 ms)
      ✓ devuelve 400 si faltan campos obligatorios (name o type) (9 ms)
      ✓ devuelve 400 si type no es un valor permitido (3 ms)
      ✓ devuelve 400 si los campos tienen un tipo incorrecto (6 ms)
      ✓ devuelve 400 si is_active no es un booleano (1) (2 ms)
      ✓ devuelve 400 si is_active no es un booleano (0) (2 ms)
      ✓ devuelve 400 si is_active no es un booleano ("true") (3 ms)
      ✓ devuelve 400 si is_active no es un booleano ("false") (2 ms)
    PUT /api/devices/:id
      ✓ devuelve 200 al actualizar, pone opcionales no enviados en null y no cambia id ni created_at (6 ms)
      ✓ devuelve 200 al hacer PUT sin is_active y aplica su valor por defecto (true) (6 ms)
      ✓ devuelve 200 al hacer PUT manteniendo su propio name (6 ms)
      ✓ devuelve 409 al hacer PUT con el name de otro dispositivo (10 ms)
      ✓ devuelve 400 si el id no es válido (0) (3 ms)
      ✓ devuelve 400 si el id no es válido (-1) (3 ms)
      ✓ devuelve 400 si el id no es válido (abc) (2 ms)
      ✓ devuelve 404 si el dispositivo no existe (3 ms)
      ✓ devuelve 400 en PUT si el body está vacío o no es un objeto (8 ms)
      ✓ devuelve 400 en PUT si faltan campos obligatorios o type no está permitido (8 ms)
      ✓ devuelve 400 en PUT si los campos tienen un tipo incorrecto (7 ms)
      ✓ devuelve 400 en PUT si is_active no es un booleano (1) (6 ms)
      ✓ devuelve 400 en PUT si is_active no es un booleano (0) (5 ms)
      ✓ devuelve 400 en PUT si is_active no es un booleano ("true") (6 ms)
      ✓ devuelve 400 en PUT si is_active no es un booleano ("false") (5 ms)
    DELETE /api/devices/:id
      ✓ devuelve 204 sin cuerpo y luego GET por id devuelve 404 (6 ms)
      ✓ devuelve 400 si el id no es válido (0) (3 ms)
      ✓ devuelve 400 si el id no es válido (-1) (3 ms)
      ✓ devuelve 400 si el id no es válido (abc) (3 ms)
      ✓ devuelve 404 si el dispositivo no existe (3 ms)
    Borrado en cascada
      ✓ al borrar un dispositivo se borran también sus servicios y mantenimientos (16 ms)

PASS tests/maintenances.test.js
  API de mantenimientos (/api/maintenances)
    GET /api/maintenances
      ✓ devuelve 200 con una lista vacía si no hay mantenimientos (4 ms)
      ✓ devuelve 200 con todos los mantenimientos y permite filtrar por ?device_id= (17 ms)
      ✓ devuelve 400 si el filtro ?device_id= no es un entero (?device_id=abc) (3 ms)
      ✓ devuelve 400 si el filtro ?device_id= no es un entero (?device_id=1.5) (3 ms)
      ✓ devuelve 200 con lista vacía si el filtro es ?device_id=0 (7 ms)
    GET /api/maintenances/:id
      ✓ devuelve 200 con el mantenimiento solicitado (10 ms)
      ✓ devuelve 400 si el id no es válido (0) (2 ms)
      ✓ devuelve 400 si el id no es válido (-1) (3 ms)
      ✓ devuelve 400 si el id no es válido (abc) (2 ms)
      ✓ devuelve 404 si el mantenimiento no existe (3 ms)
    POST /api/maintenances
      ✓ devuelve 201 al crear un mantenimiento con is_done por defecto en false (6 ms)
      ✓ devuelve 201 respetando is_done cuando se envía como true (7 ms)
      ✓ devuelve 400 si maintenance_date es incorrecta o imposible (15-03-2026) (4 ms)
      ✓ devuelve 400 si maintenance_date es incorrecta o imposible (2026/03/15) (5 ms)
      ✓ devuelve 400 si maintenance_date es incorrecta o imposible (2026-3-1) (5 ms)
      ✓ devuelve 400 si maintenance_date es incorrecta o imposible (no-fecha) (4 ms)
      ✓ devuelve 400 si maintenance_date es incorrecta o imposible (2026-02-30) (5 ms)
      ✓ devuelve 400 si device_id no existe o viene como texto (4 ms)
      ✓ devuelve 400 si el body está vacío, no es objeto o faltan campos obligatorios (9 ms)
      ✓ devuelve 400 si type no está permitido o los tipos son incorrectos (7 ms)
      ✓ devuelve 400 si is_done no es un booleano (1) (5 ms)
      ✓ devuelve 400 si is_done no es un booleano (0) (5 ms)
      ✓ devuelve 400 si is_done no es un booleano ("true") (7 ms)
      ✓ devuelve 400 si is_done no es un booleano ("false") (8 ms)
    PUT /api/maintenances/:id
      ✓ devuelve 200 al actualizar, aplica is_done por defecto si no se envía y no cambia id ni created_at (11 ms)
      ✓ devuelve 200 al cambiar device_id a otro dispositivo existente (11 ms)
      ✓ devuelve 400 si en PUT el device_id no existe o es texto (12 ms)
      ✓ devuelve 400 en PUT si el body está vacío o no es un objeto (11 ms)
      ✓ devuelve 400 en PUT si faltan campos obligatorios, type no está permitido o tipos son incorrectos (13 ms)
      ✓ devuelve 400 en PUT si maintenance_date es incorrecta o imposible (15-03-2026) (7 ms)
      ✓ devuelve 400 en PUT si maintenance_date es incorrecta o imposible (2026/03/15) (8 ms)
      ✓ devuelve 400 en PUT si maintenance_date es incorrecta o imposible (2026-3-1) (8 ms)
      ✓ devuelve 400 en PUT si maintenance_date es incorrecta o imposible (no-fecha) (8 ms)
      ✓ devuelve 400 en PUT si maintenance_date es incorrecta o imposible (2026-02-30) (9 ms)
      ✓ devuelve 400 en PUT si is_done no es un booleano (1) (9 ms)
      ✓ devuelve 400 en PUT si is_done no es un booleano (0) (8 ms)
      ✓ devuelve 400 en PUT si is_done no es un booleano ("true") (8 ms)
      ✓ devuelve 400 en PUT si is_done no es un booleano ("false") (11 ms)
      ✓ devuelve 400 si el id no es válido (0) (5 ms)
      ✓ devuelve 400 si el id no es válido (-1) (5 ms)
      ✓ devuelve 400 si el id no es válido (abc) (5 ms)
      ✓ devuelve 404 si el mantenimiento no existe (5 ms)
    DELETE /api/maintenances/:id
      ✓ devuelve 204 sin cuerpo y luego GET por id devuelve 404 (10 ms)
      ✓ devuelve 400 si el id no es válido (0) (2 ms)
      ✓ devuelve 400 si el id no es válido (-1) (2 ms)
      ✓ devuelve 400 si el id no es válido (abc) (3 ms)
      ✓ devuelve 404 si el mantenimiento no existe (2 ms)

PASS tests/errors.test.js
  Gestión centralizada de errores
    ✓ devuelve 400 con { error: "JSON no válido" } cuando el JSON está mal formado (13 ms)
    ✓ devuelve 500 con { error: "Error interno del servidor" } sin detalles internos ni stack ante un fallo inesperado (6 ms)

Test Suites: 4 passed, 4 total
Tests:       137 passed, 137 total
Snapshots:   0 total
Time:        2.199 s
Ran all test suites.
```

---

### 5. Dudas o suposiciones
Ninguna; todos los casos estaban especificados en [PLAN.md](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/PLAN.md) y en las validaciones de `src/controllers/validation.js`.

---

## Turno 3

### Usuario

OBJETIVO
Tercera ronda corta del Paso 8: he revisado tus pruebas y falta un caso.

CONTEXTO
- En la ronda 1, el test "devuelve 400 si los datos enviados en PUT son inválidos" de devices usaba name: '' (texto vacío). En la ronda 2 lo sustituiste por otros tres casos y ahora ningún test comprueba un texto vacío: ni name en devices (POST y PUT), ni name en services, ni description en maintenances.
- Hay 137 pruebas y todas pasan.

REQUISITOS
1. Lee src/controllers/validation.js (requireNonEmptyString y similares) y PLAN.md para saber qué dice el contrato sobre los textos vacíos y si un texto con solo espacios cuenta como vacío.
2. Añade con it.each pruebas de 400 para texto vacío (''), en POST y en PUT: name en devices y en services, y description en maintenances. Añade el caso de solo espacios ('   ') únicamente si el contrato o validation.js dicen que debe dar 400. Si no lo dicen, cuéntame cuál es el comportamiento real y no lo pruebes.
3. Antes de ejecutar, copia docs/evidencias/resultado-pruebas.txt a docs/evidencias/resultado-pruebas-ronda2.txt.
4. Ejecuta npm test -- --verbose. Si alguna prueba falla, analiza si el fallo está en src/ o en la prueba, corrige solo un fallo real y dime el cambio y el motivo. No cambies una prueba para esconder un fallo. Si todo pasa, dilo tal cual.
5. Guarda la salida completa de la última ejecución en docs/evidencias/resultado-pruebas.txt (con tee, sin editarla a mano). Si hubo ejecuciones con fallos, guarda también esa salida en docs/evidencias/resultado-pruebas-ronda3-fallos.txt.

RESTRICCIONES
- CommonJS, nivel de alumno de 2º de DAM, sin librerías nuevas y sin tocar package.json. Comentarios en español y pocos.

QUÉ NO HACER
- No tocar public/, migraciones, seeds ni PLAN.md. No hacer commit ni exportar la conversación. No inventar requisitos.

AL TERMINAR
Devuélveme: los ficheros modificados, solo los bloques de pruebas nuevos (no hace falta repetir los ficheros enteros), los cambios en src/ (si hubo) con su motivo, cada ejecución con fallos (resumen, causa y corrección), la salida completa de la última ejecución, y el número de pruebas antes (137) y después.

### Acciones realizadas
- Edición de ficheros: `tests/devices.test.js`, `tests/services.test.js`, `tests/maintenances.test.js`.
- Creación/actualización de evidencias: `docs/evidencias/resultado-pruebas-ronda2.txt`, `docs/evidencias/resultado-pruebas.txt`.
- Lectura de ficheros: `docs/evidencias/resultado-pruebas.txt`.
- Comandos ejecutados: `cp docs/evidencias/resultado-pruebas.txt docs/evidencias/resultado-pruebas-ronda2.txt`, `npm test -- --verbose 2>&1 | tee docs/evidencias/resultado-pruebas.txt`.

### Antigravity

Tercera ronda completada: en [src/controllers/validation.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/src/controllers/validation.js#L38-L42), `requireNonEmptyString` comprueba `typeof value !== 'string' || value.trim() === ''`, por lo que tanto `''` como `'   '` devuelven `400`. Se han añadido ambos casos con `it.each(['', '   '])` en `POST` y `PUT` para `name` en `devices` y `services`, y para `description` en `maintenances`.

### 1. Ficheros modificados o creados
- Creado: [docs/evidencias/resultado-pruebas-ronda2.txt](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/docs/evidencias/resultado-pruebas-ronda2.txt)
- Modificado: [tests/devices.test.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/tests/devices.test.js)
- Modificado: [tests/services.test.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/tests/services.test.js)
- Modificado: [tests/maintenances.test.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/tests/maintenances.test.js)
- Actualizado: [docs/evidencias/resultado-pruebas.txt](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/docs/evidencias/resultado-pruebas.txt)

---

### 2. Bloques de pruebas nuevos

#### En [tests/devices.test.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/tests/devices.test.js)
```javascript
    it.each(['', '   '])(
      'devuelve 400 si name está vacío o solo tiene espacios (%p)',
      async (emptyName) => {
        const res = await request(app).post('/api/devices').send({
          name: emptyName,
          type: 'server',
        });
        expectErrorResponse(res, 400);
      }
    );
```
```javascript
    it.each(['', '   '])(
      'devuelve 400 en PUT si name está vacío o solo tiene espacios (%p)',
      async (emptyName) => {
        const created = await request(app).post('/api/devices').send({
          name: 'equipo-valido',
          type: 'server',
        });

        const res = await request(app)
          .put(`/api/devices/${created.body.id}`)
          .send({ name: emptyName, type: 'server' });
        expectErrorResponse(res, 400);
      }
    );
```

#### En [tests/services.test.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/tests/services.test.js)
```javascript
    it.each(['', '   '])(
      'devuelve 400 si name está vacío o solo tiene espacios (%p)',
      async (emptyName) => {
        const device = await createTestDevice();

        const res = await request(app).post('/api/services').send({
          device_id: device.id,
          name: emptyName,
        });
        expectErrorResponse(res, 400);
      }
    );
```
```javascript
    it.each(['', '   '])(
      'devuelve 400 en PUT si name está vacío o solo tiene espacios (%p)',
      async (emptyName) => {
        const device = await createTestDevice();
        const created = await request(app).post('/api/services').send({
          device_id: device.id,
          name: 'Samba',
        });

        const res = await request(app)
          .put(`/api/services/${created.body.id}`)
          .send({ device_id: device.id, name: emptyName });
        expectErrorResponse(res, 400);
      }
    );
```

#### En [tests/maintenances.test.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/tests/maintenances.test.js)
```javascript
    it.each(['', '   '])(
      'devuelve 400 si description está vacío o solo tiene espacios (%p)',
      async (emptyDescription) => {
        const device = await createTestDevice();

        const res = await request(app).post('/api/maintenances').send({
          device_id: device.id,
          type: 'update',
          description: emptyDescription,
          maintenance_date: '2026-03-10',
        });
        expectErrorResponse(res, 400);
      }
    );
```
```javascript
    it.each(['', '   '])(
      'devuelve 400 en PUT si description está vacío o solo tiene espacios (%p)',
      async (emptyDescription) => {
        const device = await createTestDevice();
        const created = await request(app).post('/api/maintenances').send({
          device_id: device.id,
          type: 'update',
          description: 'Parche',
          maintenance_date: '2026-03-10',
        });

        const res = await request(app)
          .put(`/api/maintenances/${created.body.id}`)
          .send({
            device_id: device.id,
            type: 'update',
            description: emptyDescription,
            maintenance_date: '2026-03-10',
          });
        expectErrorResponse(res, 400);
      }
    );
```

---

### 3. Cambios en `src/`, ejecuciones y conteo de pruebas
- **Cambios en `src/`**: ninguno.
- **Ejecuciones con fallos**: ninguna; todo pasó a la primera.
- **Número de pruebas**: antes **137**, después **149** (+12).

#### Salida completa de la última ejecución (`npm test -- --verbose`)
```text

> sos@1.0.0 test
> jest --verbose

PASS tests/errors.test.js
  Gestión centralizada de errores
    ✓ devuelve 400 con { error: "JSON no válido" } cuando el JSON está mal formado (49 ms)
    ✓ devuelve 500 con { error: "Error interno del servidor" } sin detalles internos ni stack ante un fallo inesperado (12 ms)

PASS tests/devices.test.js
  API de dispositivos (/api/devices)
    GET /api/devices
      ✓ devuelve 200 con una lista vacía si no hay dispositivos (42 ms)
      ✓ devuelve 200 con la lista de dispositivos creados (29 ms)
    GET /api/devices/:id
      ✓ devuelve 200 con el dispositivo solicitado (13 ms)
      ✓ devuelve 400 si el id no es válido (0) (6 ms)
      ✓ devuelve 400 si el id no es válido (-1) (4 ms)
      ✓ devuelve 400 si el id no es válido (abc) (7 ms)
      ✓ devuelve 404 si el dispositivo no existe (5 ms)
    POST /api/devices
      ✓ devuelve 201 al crear un dispositivo con valores por defecto y booleanos (6 ms)
      ✓ devuelve 201 respetando is_active cuando se envía como false (6 ms)
      ✓ devuelve 409 si ya existe un dispositivo con el mismo name (8 ms)
      ✓ devuelve 400 si el body está vacío o no es un objeto (8 ms)
      ✓ devuelve 400 si faltan campos obligatorios (name o type) (6 ms)
      ✓ devuelve 400 si name está vacío o solo tiene espacios ("") (4 ms)
      ✓ devuelve 400 si name está vacío o solo tiene espacios ("   ") (4 ms)
      ✓ devuelve 400 si type no es un valor permitido (4 ms)
      ✓ devuelve 400 si los campos tienen un tipo incorrecto (8 ms)
      ✓ devuelve 400 si is_active no es un booleano (1) (3 ms)
      ✓ devuelve 400 si is_active no es un booleano (0) (5 ms)
      ✓ devuelve 400 si is_active no es un booleano ("true") (3 ms)
      ✓ devuelve 400 si is_active no es un booleano ("false") (4 ms)
    PUT /api/devices/:id
      ✓ devuelve 200 al actualizar, pone opcionales no enviados en null y no cambia id ni created_at (8 ms)
      ✓ devuelve 200 al hacer PUT sin is_active y aplica su valor por defecto (true) (10 ms)
      ✓ devuelve 200 al hacer PUT manteniendo su propio name (8 ms)
      ✓ devuelve 409 al hacer PUT con el name de otro dispositivo (12 ms)
      ✓ devuelve 400 si el id no es válido (0) (5 ms)
      ✓ devuelve 400 si el id no es válido (-1) (3 ms)
      ✓ devuelve 400 si el id no es válido (abc) (4 ms)
      ✓ devuelve 404 si el dispositivo no existe (4 ms)
      ✓ devuelve 400 en PUT si el body está vacío o no es un objeto (8 ms)
      ✓ devuelve 400 en PUT si faltan campos obligatorios o type no está permitido (12 ms)
      ✓ devuelve 400 en PUT si name está vacío o solo tiene espacios ("") (7 ms)
      ✓ devuelve 400 en PUT si name está vacío o solo tiene espacios ("   ") (8 ms)
      ✓ devuelve 400 en PUT si los campos tienen un tipo incorrecto (9 ms)
      ✓ devuelve 400 en PUT si is_active no es un booleano (1) (7 ms)
      ✓ devuelve 400 en PUT si is_active no es un booleano (0) (6 ms)
      ✓ devuelve 400 en PUT si is_active no es un booleano ("true") (6 ms)
      ✓ devuelve 400 en PUT si is_active no es un booleano ("false") (6 ms)
    DELETE /api/devices/:id
      ✓ devuelve 204 sin cuerpo y luego GET por id devuelve 404 (10 ms)
      ✓ devuelve 400 si el id no es válido (0) (6 ms)
      ✓ devuelve 400 si el id no es válido (-1) (5 ms)
      ✓ devuelve 400 si el id no es válido (abc) (10 ms)
      ✓ devuelve 404 si el dispositivo no existe (4 ms)
    Borrado en cascada
      ✓ al borrar un dispositivo se borran también sus servicios y mantenimientos (30 ms)

PASS tests/maintenances.test.js
  API de mantenimientos (/api/maintenances)
    GET /api/maintenances
      ✓ devuelve 200 con una lista vacía si no hay mantenimientos (38 ms)
      ✓ devuelve 200 con todos los mantenimientos y permite filtrar por ?device_id= (43 ms)
      ✓ devuelve 400 si el filtro ?device_id= no es un entero (?device_id=abc) (6 ms)
      ✓ devuelve 400 si el filtro ?device_id= no es un entero (?device_id=1.5) (8 ms)
      ✓ devuelve 200 con lista vacía si el filtro es ?device_id=0 (14 ms)
    GET /api/maintenances/:id
      ✓ devuelve 200 con el mantenimiento solicitado (13 ms)
      ✓ devuelve 400 si el id no es válido (0) (4 ms)
      ✓ devuelve 400 si el id no es válido (-1) (4 ms)
      ✓ devuelve 400 si el id no es válido (abc) (3 ms)
      ✓ devuelve 404 si el mantenimiento no existe (4 ms)
    POST /api/maintenances
      ✓ devuelve 201 al crear un mantenimiento con is_done por defecto en false (8 ms)
      ✓ devuelve 201 respetando is_done cuando se envía como true (10 ms)
      ✓ devuelve 400 si maintenance_date es incorrecta o imposible (15-03-2026) (7 ms)
      ✓ devuelve 400 si maintenance_date es incorrecta o imposible (2026/03/15) (13 ms)
      ✓ devuelve 400 si maintenance_date es incorrecta o imposible (2026-3-1) (13 ms)
      ✓ devuelve 400 si maintenance_date es incorrecta o imposible (no-fecha) (7 ms)
      ✓ devuelve 400 si maintenance_date es incorrecta o imposible (2026-02-30) (6 ms)
      ✓ devuelve 400 si device_id no existe o viene como texto (5 ms)
      ✓ devuelve 400 si el body está vacío, no es objeto o faltan campos obligatorios (12 ms)
      ✓ devuelve 400 si description está vacío o solo tiene espacios ("") (7 ms)
      ✓ devuelve 400 si description está vacío o solo tiene espacios ("   ") (6 ms)
      ✓ devuelve 400 si type no está permitido o los tipos son incorrectos (9 ms)
      ✓ devuelve 400 si is_done no es un booleano (1) (7 ms)
      ✓ devuelve 400 si is_done no es un booleano (0) (6 ms)
      ✓ devuelve 400 si is_done no es un booleano ("true") (6 ms)
      ✓ devuelve 400 si is_done no es un booleano ("false") (7 ms)
    PUT /api/maintenances/:id
      ✓ devuelve 200 al actualizar, aplica is_done por defecto si no se envía y no cambia id ni created_at (10 ms)
      ✓ devuelve 200 al cambiar device_id a otro dispositivo existente (19 ms)
      ✓ devuelve 400 si en PUT el device_id no existe o es texto (20 ms)
      ✓ devuelve 400 en PUT si el body está vacío o no es un objeto (14 ms)
      ✓ devuelve 400 en PUT si faltan campos obligatorios, type no está permitido o tipos son incorrectos (17 ms)
      ✓ devuelve 400 en PUT si description está vacío o solo tiene espacios ("") (11 ms)
      ✓ devuelve 400 en PUT si description está vacío o solo tiene espacios ("   ") (12 ms)
      ✓ devuelve 400 en PUT si maintenance_date es incorrecta o imposible (15-03-2026) (11 ms)
      ✓ devuelve 400 en PUT si maintenance_date es incorrecta o imposible (2026/03/15) (11 ms)
      ✓ devuelve 400 en PUT si maintenance_date es incorrecta o imposible (2026-3-1) (10 ms)
      ✓ devuelve 400 en PUT si maintenance_date es incorrecta o imposible (no-fecha) (11 ms)
      ✓ devuelve 400 en PUT si maintenance_date es incorrecta o imposible (2026-02-30) (11 ms)
      ✓ devuelve 400 en PUT si is_done no es un booleano (1) (10 ms)
      ✓ devuelve 400 en PUT si is_done no es un booleano (0) (10 ms)
      ✓ devuelve 400 en PUT si is_done no es un booleano ("true") (9 ms)
      ✓ devuelve 400 en PUT si is_done no es un booleano ("false") (8 ms)
      ✓ devuelve 400 si el id no es válido (0) (5 ms)
      ✓ devuelve 400 si el id no es válido (-1) (5 ms)
      ✓ devuelve 400 si el id no es válido (abc) (5 ms)
      ✓ devuelve 404 si el mantenimiento no existe (5 ms)
    DELETE /api/maintenances/:id
      ✓ devuelve 204 sin cuerpo y luego GET por id devuelve 404 (10 ms)
      ✓ devuelve 400 si el id no es válido (0) (6 ms)
      ✓ devuelve 400 si el id no es válido (-1) (2 ms)
      ✓ devuelve 400 si el id no es válido (abc) (3 ms)
      ✓ devuelve 404 si el mantenimiento no existe (2 ms)

PASS tests/services.test.js
  API de servicios (/api/services)
    GET /api/services
      ✓ devuelve 200 con una lista vacía si no hay servicios (36 ms)
      ✓ devuelve 200 con todos los servicios y permite filtrar por ?device_id= (41 ms)
      ✓ devuelve 400 si el filtro ?device_id= no es un entero (?device_id=abc) (5 ms)
      ✓ devuelve 400 si el filtro ?device_id= no es un entero (?device_id=1.5) (6 ms)
      ✓ devuelve 200 con lista vacía si el filtro es ?device_id=0 (13 ms)
    GET /api/services/:id
      ✓ devuelve 200 con el servicio solicitado (13 ms)
      ✓ devuelve 400 si el id no es válido (0) (4 ms)
      ✓ devuelve 400 si el id no es válido (-1) (3 ms)
      ✓ devuelve 400 si el id no es válido (abc) (4 ms)
      ✓ devuelve 404 si el servicio no existe (5 ms)
    POST /api/services
      ✓ devuelve 201 al crear un servicio con valores por defecto y port sin enviar (8 ms)
      ✓ devuelve 201 cuando port es null y is_running es false (7 ms)
      ✓ devuelve 201 cuando port es un entero válido en rango (1) (11 ms)
      ✓ devuelve 201 cuando port es un entero válido en rango (8080) (7 ms)
      ✓ devuelve 201 cuando port es un entero válido en rango (65535) (7 ms)
      ✓ devuelve 400 si port está fuera de rango o no es un entero (0) (10 ms)
      ✓ devuelve 400 si port está fuera de rango o no es un entero (70000) (7 ms)
      ✓ devuelve 400 si port está fuera de rango o no es un entero ("80") (7 ms)
      ✓ devuelve 400 si port está fuera de rango o no es un entero (1.5) (6 ms)
      ✓ devuelve 400 si device_id no existe o viene como texto (6 ms)
      ✓ devuelve 400 si el body está vacío, no es objeto o faltan campos obligatorios (12 ms)
      ✓ devuelve 400 si name está vacío o solo tiene espacios ("") (8 ms)
      ✓ devuelve 400 si name está vacío o solo tiene espacios ("   ") (8 ms)
      ✓ devuelve 400 si los campos tienen un tipo incorrecto (9 ms)
      ✓ devuelve 400 si is_running no es un booleano (1) (6 ms)
      ✓ devuelve 400 si is_running no es un booleano (0) (6 ms)
      ✓ devuelve 400 si is_running no es un booleano ("true") (6 ms)
      ✓ devuelve 400 si is_running no es un booleano ("false") (7 ms)
    PUT /api/services/:id
      ✓ devuelve 200 al actualizar, deja opcionales no enviados en null y no cambia id ni created_at (11 ms)
      ✓ devuelve 200 al hacer PUT sin is_running y aplica su valor por defecto (true) (12 ms)
      ✓ devuelve 200 al cambiar device_id a otro dispositivo existente (29 ms)
      ✓ devuelve 400 si en PUT el device_id no existe o es texto (13 ms)
      ✓ devuelve 400 en PUT si el body está vacío o no es un objeto (12 ms)
      ✓ devuelve 400 en PUT si faltan campos obligatorios o tienen tipo incorrecto (16 ms)
      ✓ devuelve 400 en PUT si name está vacío o solo tiene espacios ("") (14 ms)
      ✓ devuelve 400 en PUT si name está vacío o solo tiene espacios ("   ") (10 ms)
      ✓ devuelve 400 en PUT si port es inválido (0) (10 ms)
      ✓ devuelve 400 en PUT si port es inválido (70000) (11 ms)
      ✓ devuelve 400 en PUT si port es inválido ("80") (10 ms)
      ✓ devuelve 400 en PUT si port es inválido (1.5) (12 ms)
      ✓ devuelve 400 en PUT si is_running no es un booleano (1) (11 ms)
      ✓ devuelve 400 en PUT si is_running no es un booleano (0) (9 ms)
      ✓ devuelve 400 en PUT si is_running no es un booleano ("true") (11 ms)
      ✓ devuelve 400 en PUT si is_running no es un booleano ("false") (9 ms)
      ✓ devuelve 400 si el id no es válido (0) (6 ms)
      ✓ devuelve 400 si el id no es válido (-1) (6 ms)
      ✓ devuelve 400 si el id no es válido (abc) (7 ms)
      ✓ devuelve 404 si el servicio no existe (7 ms)
    DELETE /api/services/:id
      ✓ devuelve 204 sin cuerpo y luego GET por id devuelve 404 (10 ms)
      ✓ devuelve 400 si el id no es válido (0) (3 ms)
      ✓ devuelve 400 si el id no es válido (-1) (3 ms)
      ✓ devuelve 400 si el id no es válido (abc) (3 ms)
      ✓ devuelve 404 si el servicio no existe (4 ms)

Test Suites: 4 passed, 4 total
Tests:       149 passed, 149 total
Snapshots:   0 total
Time:        1.814 s, estimated 2 s
Ran all test suites.
```
