# Sala de Máquinas

Aplicación web para llevar el inventario y el control de mantenimiento de un homelab. Permite gestionar dispositivos (`devices`), los servicios que corren en cada uno (`services`) y las tareas de mantenimiento realizadas o pendientes (`maintenances`), con validación en el servidor y persistencia en SQLite.

## Requisitos

- Node.js (probado con la versión `v22.23.4`)
- npm

## Instalación y puesta en marcha

La carpeta `data/` con la base de datos SQLite no se sube a Git (está incluida en `.gitignore`), por lo que tras clonar el repositorio es necesario ejecutar las migraciones y los datos de prueba antes de arrancar:

```bash
npm install
npm run migrate
npm run seed
npm start
```

Al ejecutar `npm run migrate` (o al arrancar en entorno `development`), la aplicación crea automáticamente la carpeta `data/` si no existe.

Una vez arrancado el servidor, la aplicación se abre en `http://localhost:3000`. Express sirve tanto el frontend estático desde `public/` como la API REST bajo `/api/` desde ese mismo puerto.

## Scripts de npm disponibles

- `npm start`: arranca el servidor con `node src/server.js` (puerto 3000).
- `npm run dev`: arranca el servidor en desarrollo con `nodemon src/server.js` para reiniciar ante cambios.
- `npm test`: ejecuta las pruebas automatizadas con Jest.
- `npm run migrate`: aplica las migraciones pendientes en la base de datos con Knex.
- `npm run seed`: carga los datos de prueba iniciales en la base de datos.

## API REST

| Método | Ruta | Qué hace |
| --- | --- | --- |
| GET | `/api/devices` | Lista todos los dispositivos |
| GET | `/api/devices/:id` | Obtiene un dispositivo por su id |
| POST | `/api/devices` | Crea un dispositivo nuevo |
| PUT | `/api/devices/:id` | Actualiza un dispositivo existente |
| DELETE | `/api/devices/:id` | Elimina un dispositivo y sus servicios y mantenimientos asociados |
| GET | `/api/services` | Lista todos los servicios (admite `?device_id=`) |
| GET | `/api/services/:id` | Obtiene un servicio por su id |
| POST | `/api/services` | Crea un servicio nuevo |
| PUT | `/api/services/:id` | Actualiza un servicio existente |
| DELETE | `/api/services/:id` | Elimina un servicio |
| GET | `/api/maintenances` | Lista todos los mantenimientos (admite `?device_id=`) |
| GET | `/api/maintenances/:id` | Obtiene un mantenimiento por su id |
| POST | `/api/maintenances` | Crea un mantenimiento nuevo |
| PUT | `/api/maintenances/:id` | Actualiza un mantenimiento existente |
| DELETE | `/api/maintenances/:id` | Elimina un mantenimiento |

Códigos de estado principales:
- `200`: petición correcta (consulta, listado o actualización).
- `201`: registro creado correctamente.
- `204`: registro eliminado correctamente (sin contenido en la respuesta).
- `400`: datos, parámetros o JSON no válidos.
- `404`: el recurso solicitado no existe.
- `409`: conflicto por `name` repetido en `devices`.
- `500`: error interno del servidor.

## Pruebas

Para ejecutar la suite de pruebas (149 pruebas en 4 ficheros con Jest y Supertest):

```bash
npm test
```

Las pruebas usan una base de datos SQLite en memoria (`:memory:`), por lo que no modifican la base de datos de desarrollo. Los resultados de ejecución están guardados en `docs/evidencias/` (el resultado final está en `docs/evidencias/resultado-pruebas.txt`).

## Estructura del proyecto

```text
.
├── .agent/
│   └── skills/         Skills personalizadas (rest-endpoints y crud-interface)
├── .gitignore          Excluye node_modules/ y data/ del control de versiones
├── PLAN.md             Planificación, arquitectura, modelo de datos y checklist
├── README.md           Documentación del proyecto
├── data/               Base de datos SQLite de desarrollo (no se sube a Git)
├── db/
│   ├── migrations/     Migraciones de las tablas devices, services y maintenances
│   └── seeds/          Datos de prueba iniciales
├── docs/
│   ├── conversaciones/ Conversaciones exportadas del desarrollo con IA
│   └── evidencias/     Resultados de pruebas y capturas del frontend
├── knexfile.js         Configuración de Knex para development y test
├── package.json        Dependencias y scripts de npm
├── public/             Frontend en HTML, CSS y JavaScript plano (css/ y js/)
├── src/
│   ├── app.js          Configuración de Express, estáticos, rutas y errores
│   ├── server.js       Arranque del servidor en el puerto 3000
│   ├── db.js           Instancia de conexión de Knex
│   ├── routes/         Definición de rutas de la API
│   ├── controllers/    Validación de peticiones y respuestas HTTP
│   ├── services/       Lógica de negocio y consultas a la base de datos
│   └── middleware/     Middleware centralizado de gestión de errores
└── tests/              Pruebas automatizadas con Jest y Supertest
```

## Desarrollo con IA

Esta aplicación se ha desarrollado con ayuda de Google Antigravity siguiendo la planificación definida en `PLAN.md`. Durante el proceso se crearon dos skills propias en `.agent/skills/` (`rest-endpoints` para la API y `crud-interface` para el frontend) con las convenciones del proyecto. Las conversaciones de cada fase están exportadas en `docs/conversaciones/` y las evidencias de pruebas en `docs/evidencias/`.
