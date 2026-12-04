---
name: rest-endpoints
description: Convenciones y pasos para crear o modificar endpoints REST de la API (servicios, controladores, rutas y registro en app.js) del proyecto Sala de Máquinas. Úsala siempre que haya que implementar, ampliar o corregir un endpoint en src/routes/, src/controllers/, src/services/ o src/app.js.
---

# Endpoints REST de la API

## Qué hace

Define las reglas y el orden de trabajo para crear o modificar los endpoints REST de los recursos de **Sala de Máquinas** (`devices`, `services` y `maintenances`) usando Node.js, Express, Knex y SQLite, siguiendo la arquitectura por capas y el contrato definido en `PLAN.md`.

## Instrucciones

1. **Leer `PLAN.md` (secciones 4 y 5)**
   - Revisa el contrato de la API (sección 4) y las columnas, tipos y restricciones del recurso (sección 5).
   - `PLAN.md` es la fuente de verdad: si esta skill y `PLAN.md` se contradicen, manda siempre `PLAN.md`.

2. **Crear o ampliar el servicio (`src/services/<recurso>.service.js`)**
   - Ficheros permitidos: `devices.service.js`, `services.service.js` y `maintenances.service.js`.
   - Usa la conexión Knex de `src/db.js` (`const db = require('../db')`).
   - Aquí va la lógica de negocio y todas las consultas a SQLite.
   - Convierte los campos booleanos (`is_active`, `is_running`, `is_done`) entre `0`/`1` (SQLite) y `true`/`false` (API) dentro del servicio.
   - Si en `POST` o `PUT` no se envía un campo booleano, aplica su valor por defecto (`true` / `1` en `is_active` e `is_running`; `false` / `0` en `is_done`).
   - En `PUT`, trata la actualización como un `POST` sobre un `id` existente: los campos opcionales no enviados se guardan como `null`, los booleanos no enviados toman su valor por defecto y `id` y `created_at` no se modifican.
   - Si una operación detecta un conflicto de negocio o un recurso inexistente:
     - `id` no encontrado → lanza error con `status: 404` y mensaje en español.
     - `name` de `device` repetido (en un PUT, solo si lo tiene otro `device`, no el mismo) → lanza error con `status: 409` y mensaje en español.
     - `device_id` que no existe en `devices` (para `services` o `maintenances`) → lanza error con `status: 400` y mensaje en español.

3. **Crear o ampliar el controlador (`src/controllers/<recurso>.controller.js`)**
   - Recibe `req`, `res` y `next`, valida los parámetros de entrada y llama al servicio.
   - Envuelve la lógica en `try { ... } catch (err) { next(err); }` para delegar todos los errores al middleware central.
   - **Validación de parámetros y tipos del body** (si falla cualquier comprobación, pasa un error con `status: 400` y mensaje en español a `next(err)` antes de llamar al servicio):
     - `:id` en la URL: debe ser un entero positivo válido (`Number.isInteger(id) && id > 0`).
     - `?device_id=` en `GET /api/services` y `GET /api/maintenances`: si se envía, debe ser un entero válido.
     - Cuerpo (`req.body`) en `POST` y `PUT`: debe ser un objeto JSON válido.
     - Campos de texto obligatorios: deben ser `string` y no estar vacíos (`valor.trim() !== ''`):
       - `devices`: `name`, `type`.
       - `services`: `name`.
       - `maintenances`: `type`, `description`, `maintenance_date`.
     - `device_id` obligatorio en `services` y `maintenances`: debe ser un entero positivo (`Number.isInteger(device_id) && device_id > 0`).
     - Campos de texto opcionales (`location`, `ip_address` en `devices`; `description` en `services`): pueden venir ausentes (`undefined`) o `null`. Si vienen informados, deben ser `string`.
     - Campos booleanos (`is_active`, `is_running`, `is_done`): pueden venir ausentes (`undefined`). Si vienen informados, deben ser `true` o `false` (`typeof valor === 'boolean'`), nunca números ni cadenas.
     - Valores permitidos, rangos y formatos:
       - `devices.type`: `server`, `nas`, `router`, `switch`, `other`.
       - `maintenances.type`: `update`, `cleaning`, `backup`, `repair`, `other`.
       - `services.port`: opcional (puede venir ausente o `null`); si viene informado, debe ser un entero entre `1` y `65535` (`Number.isInteger(port) && port >= 1 && port <= 65535`).
       - `maintenances.maintenance_date`: fecha real válida en formato `YYYY-MM-DD`.
   - **Formato de respuestas y códigos de estado**:
     - Devuelve siempre JSON con los nombres de campo en inglés definidos en `PLAN.md`.
     - `GET /api/{resource}` → `200` con el array de registros.
     - `GET /api/{resource}/:id` → `200` con el objeto del registro.
     - `POST /api/{resource}` → `201` con el objeto creado.
     - `PUT /api/{resource}/:id` → `200` con el objeto actualizado.
     - `DELETE /api/{resource}/:id` → `204` sin contenido (`res.status(204).send()`).

4. **Definir la ruta (`src/routes/<recurso>.routes.js`)**
   - Crea un `express.Router()` y asocia cada método HTTP con su función del controlador:
     - `GET /` → listar (`?device_id=` opcional en `services` y `maintenances`)
     - `GET /:id` → obtener por id
     - `POST /` → crear
     - `PUT /:id` → actualizar
     - `DELETE /:id` → borrar

5. **Registrar la ruta y el middleware de errores en `src/app.js`**
   - Configura `cors()` y `express.json()`.
   - Monta cada router bajo su prefijo `/api/{resource}` (`/api/devices`, `/api/services`, `/api/maintenances`).
   - Registra al final (después de todas las rutas) el middleware central de errores de `src/middleware/`.
   - **Tratamiento de errores y regla de seguridad**:
     - Todos los errores responden en JSON con el formato `{ "error": "mensaje" }` y texto en español.
     - **JSON mal formado**: si `express.json()` recibe un cuerpo con sintaxis JSON inválida, lanza un error con `status: 400` y `type: 'entity.parse.failed'` (con mensaje del parser en inglés). El middleware debe interceptarlo y responder `400` con un mensaje fijo en español (por ejemplo, `{ "error": "JSON no válido" }`), sin devolver el mensaje del parser.
     - Errores controlados (`400`, `404`, `409`): devuelven su código HTTP y su mensaje en español.
     - **Regla de seguridad**: cualquier error inesperado (sin código controlado o `500`) responde siempre con código `500` y un mensaje genérico en español (por ejemplo, `{ "error": "Error interno del servidor" }`), sin incluir nunca el `stack` ni detalles internos de SQL o Knex.

6. **Comprobar el contrato**
   - Verifica que las rutas, métodos HTTP, códigos de estado (`200`, `201`, `204`, `400`, `404`, `409`, `500`), nombres de campos en inglés y formato `{ "error": "mensaje" }` coinciden exactamente con la sección 4 de `PLAN.md`.

## Ejemplo

Ejemplo mínimo para listar dispositivos (`GET /api/devices`) y obtener uno por id (`GET /api/devices/:id`):

```js
// src/services/devices.service.js
const db = require('../db');

function toApiDevice(row) {
  return { ...row, is_active: Boolean(row.is_active) };
}

async function listDevices() {
  const rows = await db('devices').select('*').orderBy('id', 'asc');
  return rows.map(toApiDevice);
}

async function getDeviceById(id) {
  const row = await db('devices').where({ id }).first();
  if (!row) {
    const err = new Error('Dispositivo no encontrado');
    err.status = 404;
    throw err;
  }
  return toApiDevice(row);
}

module.exports = { listDevices, getDeviceById };
```

```js
// src/controllers/devices.controller.js
const devicesService = require('../services/devices.service');

function parseId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    const err = new Error('El id debe ser un número entero válido');
    err.status = 400;
    throw err;
  }
  return id;
}

async function list(req, res, next) {
  try {
    const devices = await devicesService.listDevices();
    res.status(200).json(devices);
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const id = parseId(req.params.id);
    const device = await devicesService.getDeviceById(id);
    res.status(200).json(device);
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getById };
```

```js
// src/routes/devices.routes.js
const express = require('express');
const controller = require('../controllers/devices.controller');

const router = express.Router();
router.get('/', controller.list);
router.get('/:id', controller.getById);

module.exports = router;
```

```js
// src/app.js (fragmento de registro)
app.use('/api/devices', require('./routes/devices.routes'));
app.use(errorHandler); // siempre al final
```
