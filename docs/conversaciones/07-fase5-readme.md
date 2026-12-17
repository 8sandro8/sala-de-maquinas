# Fase 5 · README (Paso 11)

- **Fecha**: 17-12-2026
- **Modelo**: Gemini 4 Hydrogen

En esta conversación se realiza el Paso 11 de `PLAN.md` para el proyecto **Sala de Máquinas**: la redacción del fichero `README.md` en la raíz del proyecto y el marcado del paso en `PLAN.md`.

---

## Turno 1

### Usuario

OBJETIVO
Hacer el Paso 11 del checklist de PLAN.md: escribir el README.md de la raíz del proyecto. Solo este paso.

CONTEXTO
- Asignatura de 2º de DAM. Lee PLAN.md entero antes de empezar, sobre todo la estructura del proyecto, el contrato de la API, el modelo de datos, los scripts npm y el Paso 11.
- La app se llama "Sala de Máquinas": inventario y mantenimiento de un homelab (tablas devices, services y maintenances). Node.js + Express, SQLite con Knex, frontend en HTML, CSS y JavaScript plano que sirve Express desde public/, pruebas con Jest y Supertest (149 pruebas).
- Lo hecho hasta ahora está en el repositorio: backend en src/, migraciones y seed en db/, pruebas en tests/, frontend en public/, conversaciones con Antigravity en docs/conversaciones/ y evidencias en docs/evidencias/.
- Mira tú mismo package.json (scripts y dependencias), la estructura real de carpetas (ls) y la versión de Node (node --version). El README debe reflejar lo que hay de verdad, no lo que dice el plan si algo cambió.

REQUISITOS
Un README.md en español, claro y corto, con estos apartados:
1. Título y descripción breve de la aplicación y qué permite hacer.
2. Requisitos: Node.js (la versión con la que se ha probado, según node --version) y npm.
3. Instalación y puesta en marcha, en este orden: npm install, npm run migrate, npm run seed, npm start. Explica que la base de datos (carpeta data/) no se sube a Git, por eso hay que ejecutar migrate y seed tras clonar. Indica la URL donde se abre la app (http://localhost:3000) y que Express sirve el frontend y la API desde el mismo puerto.
4. Scripts de npm disponibles (solo los que existan en package.json) con una línea cada uno.
5. API: tabla con las rutas de /api/devices, /api/services y /api/maintenances (método, ruta y qué hace) y los códigos de estado principales (200, 201, 204, 400, 404, 409, 500).
6. Pruebas: cómo ejecutarlas (npm test), que usan una base de datos SQLite en memoria, y dónde están los resultados guardados (docs/evidencias/).
7. Estructura del proyecto: árbol de carpetas con una línea de explicación por carpeta o fichero importante, copiado de la estructura real.
8. Desarrollo con IA: breve (4-6 líneas). Se ha usado Google Antigravity para construir la aplicación siguiendo PLAN.md, con dos skills propias en .agent/skills/ (rest-endpoints y crud-interface), y las conversaciones están exportadas en docs/conversaciones/.
9. Al terminar, marca [x] el Paso 11 en PLAN.md (solo esa línea, la del Paso 11).

RESTRICCIONES
- Lenguaje sencillo y directo, como lo escribiría un alumno de 2º de DAM. Sin frases grandilocuentes, sin emojis y sin relleno.
- No inventes nada: ni funciones, ni scripts, ni rutas que no existan. Si algo no está claro, dímelo en vez de suponer.
- No añadas librerías ni cambies package.json ni ningún fichero de código.
- Trabaja solo dentro de la carpeta del proyecto. No leas ni modifiques otros proyectos, credenciales ni claves. Acepta permisos solo para comandos dentro de esta carpeta; si pide algo fuera, recházalo y avísame.

QUÉ NO HACER
- No ejecutes npm run migrate, npm run seed ni npm start (no toques la base de datos). No hagas commit ni push.
- No marques nada más en PLAN.md (los Pasos 12 y 13 y la sección 8 se hacen después).

COMPROBACIÓN
Comprueba que cada script y cada ruta que citas existe de verdad en package.json y en src/routes/, y que cada carpeta del árbol existe. Dime cuál skill has usado, si has usado alguna.

AL TERMINAR
Respóndeme con: (1) el texto completo del README.md, (2) el resultado de git status --short, (3) cómo has comprobado scripts, rutas y carpetas, y (4) lo que hayas supuesto o no hayas podido comprobar.

### Antigravity

**Acciones realizadas:**
1. Lectura de `PLAN.md` y `package.json`.
2. Ejecución de `node --version && find . -maxdepth 3 -not -path '*/node_modules*' -not -path '*/.git*' | sort` (resultado: `v22.23.4` y listado real de carpetas y ficheros).
3. Lectura de `src/app.js`, `src/server.js`, `src/routes/devices.routes.js`, `src/routes/services.routes.js`, `src/routes/maintenances.routes.js` y `.gitignore`.
4. Lectura de `knexfile.js` y `docs/evidencias/resultado-pruebas.txt`.
5. Creación de `README.md` y edición de `PLAN.md` para marcar `[x]` en la línea del Paso 11.
6. Ejecución de `git status --short` (resultado: `M PLAN.md`, `?? README.md`).

**Respuesta:**

Se ha completado el Paso 11 creando [README.md](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/README.md) y marcando `[x]` únicamente en la línea del Paso 11 de [PLAN.md](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/PLAN.md#L194). No se ha usado ninguna skill, ya que la tarea consistía solo en redactar el `README.md` y actualizar el checklist.

### 1. Texto completo de `README.md`

```markdown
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

- `npm start`: arranca el servidor en producción con `node src/server.js` (puerto 3000).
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
```

### 2. Resultado de `git status --short`

```text
 M PLAN.md
?? README.md
```

### 3. Cómo se han comprobado scripts, rutas y carpetas

- **Versión de Node**: ejecutando `node --version` (`v22.23.4`).
- **Scripts de npm**: leyendo [package.json](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/package.json#L9-L15) (`start`, `dev`, `test`, `migrate`, `seed`).
- **Rutas y servidor**: leyendo [app.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/src/app.js#L15-L23), [server.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/src/server.js#L3-L7), [devices.routes.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/src/routes/devices.routes.js), [services.routes.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/src/routes/services.routes.js) y [maintenances.routes.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/src/routes/maintenances.routes.js).
- **Carpetas y ficheros**: listando el árbol real del repositorio con `find . -maxdepth 3 -not -path '*/node_modules*' -not -path '*/.git*' | sort`, y leyendo [.gitignore](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/.gitignore) y [knexfile.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/knexfile.js).
- **Pruebas y evidencias**: leyendo [resultado-pruebas.txt](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/docs/evidencias/resultado-pruebas.txt#L182-L186).

### 4. Qué no se ha comprobado o se ha tomado de los ficheros existentes

- No se han ejecutado `npm run migrate`, `npm run seed` ni `npm start` (siguiendo la restricción de no tocar la base de datos ni arrancar el servidor).
- No se ha ejecutado `npm test` en esta sesión; el recuento de `149 passed` en `4` suites se ha tomado directamente de [resultado-pruebas.txt](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/docs/evidencias/resultado-pruebas.txt#L182-L183).
