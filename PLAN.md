# Sala de Máquinas

## 0. Reglas para el agente
- Leer siempre este fichero antes de actuar y tomarlo como punto de partida.
- Trabajar solo en la fase o el paso que se pida, sin avanzar al siguiente por su cuenta.
- No pasar a otra fase si las pruebas de la fase actual fallan.
- Si algo no está definido en el plan, preguntar en vez de suponerlo.
- Marcar con [x] los pasos del checklist cuando se completen.
- Los nombres del código, de las tablas, de las columnas y de la API van en inglés. Los textos que ve el usuario en la interfaz van en español.
- Comentarios en español, pocos y sencillos, solo los que ayuden a recordar algo importante (por ejemplo, por qué algo se hace de una forma concreta). Nada de comentarios obvios.

## 1. Descripción de la aplicación
Sala de Máquinas es una aplicación web de uso personal para llevar el inventario y el control de mantenimiento de mi homelab. Sirve para tener registrados los equipos que tengo, los servicios que corren en cada uno y las tareas de mantenimiento que se hacen sobre ellos.

El proyecto se desarrollará con código modular y siguiendo buenas prácticas de ingeniería de software.

## 2. Funcionalidades que se implementarán
- Gestionar dispositivos del homelab (crear, listar, editar y borrar).
- Gestionar los servicios que corren en cada dispositivo (crear, listar, editar y borrar).
- Gestionar los mantenimientos de cada dispositivo (crear, listar, editar y borrar).
- Un dispositivo puede tener varios servicios y varios mantenimientos.
- Validación de los datos en el servidor y mensajes de error claros.
- Los datos persisten en la base de datos.

## 3. Tecnologías seleccionadas
- Backend: Node.js con Express, `cors` (para la API) y `nodemon` (reinicia el servidor en desarrollo).
- Base de datos: SQLite (fichero local), con Knex para acceder a ella.
- Frontend: HTML, CSS y JavaScript plano. PROHIBIDO usar frameworks de frontend (React, Vue, Angular, etc.).
- La interfaz consume la API REST con fetch.
- Pruebas automatizadas con Jest y Supertest, usando SQLite en memoria.
- Git para el control de versiones.

## 4. Arquitectura propuesta
- Backend por capas: rutas, controladores y servicios. Las rutas reciben la petición, los controladores comprueban los datos de entrada y devuelven la respuesta, y los servicios hacen la lógica y hablan con la base de datos usando Knex.
- Gestión de errores centralizada en un único middleware. Los errores llevan un código HTTP y un mensaje.
- Estructura de carpetas:

```text
.
├── PLAN.md
├── README.md
├── package.json
├── knexfile.js
├── .gitignore
├── src/
│   ├── app.js         (configura Express, rutas y gestión de errores)
│   ├── server.js      (arranca el servidor en el puerto 3000)
│   ├── db.js          (conexión de Knex)
│   ├── routes/
│   ├── controllers/
│   ├── services/
│   └── middleware/    (gestión de errores)
├── db/
│   ├── migrations/
│   └── seeds/         (datos de prueba)
├── data/              (base de datos de development, no se sube a Git)
├── public/            (frontend: index.html, css/ y js/)
├── tests/
├── docs/
│   ├── conversaciones/
│   └── evidencias/    (resultado de las pruebas)
└── .agent/skills/
```

- Entornos: `development` (SQLite en un fichero dentro de `data/`, que no se sube a Git) y `test` (SQLite en memoria).
- Aviso: `services` es a la vez una tabla (los servicios del homelab) y la capa de lógica. Para no confundirlos, los ficheros de la capa se llaman `devices.service.js`, `services.service.js` y `maintenances.service.js`.

### Contrato de la API
- La API devuelve siempre JSON. Los campos van en inglés y los mensajes de error en español.
- Los campos `is_active`, `is_running` e `is_done` se envían y se reciben como `true` o `false`. La conversión a `0` o `1` se hace en la capa de servicios.
- Los errores tienen siempre este formato: `{ "error": "mensaje" }`. Los errores inesperados responden 500 con `{ "error": "Error interno del servidor" }`, sin incluir stack ni detalles internos de SQL o Knex.
- Hay tres recursos: `devices`, `services` y `maintenances`. Para cada uno existen estos endpoints, sustituyendo `{resource}` por el nombre del recurso:

| Método | Ruta | Respuesta correcta | Errores posibles |
| --- | --- | --- | --- |
| GET | `/api/{resource}` | 200 con una lista | 400 si `?device_id=` no es un entero (solo `services` y `maintenances`) |
| GET | `/api/{resource}/:id` | 200 con el registro | 400 id no válido, 404 no existe |
| POST | `/api/{resource}` | 201 con el registro creado | 400 datos no válidos, 409 name repetido (solo devices) |
| PUT | `/api/{resource}/:id` | 200 con el registro actualizado | 400, 404, 409 (solo devices) |
| DELETE | `/api/{resource}/:id` | 204 sin contenido | 400 id no válido, 404 no existe |

- La lista de `services` y la de `maintenances` aceptan el filtro opcional `?device_id=`. Si el filtro `?device_id=` no es un entero, la lista devuelve 400.
- Validaciones: los campos obligatorios deben venir informados; `type` solo admite los valores permitidos de la sección 5; `port` debe estar entre 1 y 65535; `maintenance_date` debe ser una fecha válida en formato `YYYY-MM-DD`; en `services` y `maintenances`, `device_id` debe corresponder a un `device` que exista (si no, 400); el `id` de la URL debe ser un entero positivo (mayor que 0; si no, 400).
- Un `device` con un `name` que ya existe devuelve 409 (en un PUT, solo si lo tiene otro `device`, no el mismo).
- Códigos de estado de error: 400 (datos o parámetros no válidos), 404 (no existe), 409 (`name` repetido en `devices`) y 500 (error inesperado del servidor).
- Un `PUT` funciona como un `POST` sobre un `id` que existe: se validan los mismos campos. Los campos opcionales que no se envían se guardan como `null` y los booleanos que no se envían toman su valor por defecto. Los campos `id` y `created_at` no se pueden modificar.

### Requisitos del frontend
- Una sola página (`public/index.html`) con tres bloques: dispositivos, servicios y mantenimientos. Ficheros: `public/css/styles.css`, `public/js/api.js` (llamadas a la API con `fetch`) y `public/js/main.js` (pintar la interfaz).
- Cada bloque muestra los registros en una tabla con botones para editar y borrar, y un formulario para crear y editar (el mismo formulario sirve para las dos cosas).
- Al borrar hay que pedir confirmación antes.
- Mensajes de éxito y de error visibles en la página, usando los mensajes que devuelve la API.
- Validación de los formularios en el navegador antes de enviar (campos obligatorios, `port` y fecha).
- En los formularios de `services` y `maintenances`, el dispositivo se elige en una lista desplegable, y en las tablas se muestra el nombre del dispositivo.
- Funciones reutilizables para no repetir el mismo código en los tres bloques.
- Las llamadas a la API usan `fetch` con `async/await`.
- Todos los textos de la interfaz van en español.
- Los datos que vienen de la API o del usuario se pintan con `textContent` o creando los elementos con el DOM; nunca con `innerHTML`.

## 5. Modelo de datos
### Tabla `devices`
| Columna | Tipo | Notas |
| --- | --- | --- |
| id | integer | Clave primaria autoincremental |
| name | text | Obligatorio y único |
| type | text | Obligatorio. Valores permitidos: `server`, `nas`, `router`, `switch`, `other` |
| location | text | Opcional |
| ip_address | text | Opcional |
| is_active | integer | `0` o `1`, por defecto `1` |
| created_at | datetime | Por defecto la fecha actual |

### Tabla `services`
| Columna | Tipo | Notas |
| --- | --- | --- |
| id | integer | Clave primaria autoincremental |
| device_id | integer | Clave foránea a `devices.id`, obligatorio, con `ON DELETE CASCADE` |
| name | text | Obligatorio |
| port | integer | Opcional, entre 1 y 65535 |
| description | text | Opcional |
| is_running | integer | `0` o `1`, por defecto `1` |
| created_at | datetime | Por defecto la fecha actual |

### Tabla `maintenances`
| Columna | Tipo | Notas |
| --- | --- | --- |
| id | integer | Clave primaria autoincremental |
| device_id | integer | Clave foránea a `devices.id`, obligatorio, con `ON DELETE CASCADE` |
| type | text | Obligatorio. Valores permitidos: `update`, `cleaning`, `backup`, `repair`, `other` |
| description | text | Obligatorio |
| maintenance_date | text | Formato `YYYY-MM-DD`, obligatorio |
| is_done | integer | `0` o `1`, por defecto `0` |
| created_at | datetime | Por defecto la fecha actual |

### Relaciones
- Un `device` tiene muchos `services` y muchas `maintenances`.
- Si se borra un `device`, se borran también sus `services` y `maintenances`.

### Notas de SQLite
- SQLite no tiene tipo booleano: `is_active`, `is_running` e `is_done` son enteros `0` o `1`, y se convierten a `true` o `false` en la capa de servicios.
- SQLite no activa las claves foráneas por defecto: hay que activarlas en cada conexión con `PRAGMA foreign_keys = ON`.
- La fecha de mantenimiento (`maintenance_date`) se guarda como texto en formato `YYYY-MM-DD`, y `created_at` lo genera la base de datos con la fecha actual.

### Datos de prueba (seeds)
- 3 dispositivos (por ejemplo un NAS, un servidor y un router).
- 2 o 3 servicios en los dispositivos donde tenga sentido.
- 4 o 5 mantenimientos repartidos entre ellos.

## 6. Criterios para comprobar que la aplicación funciona correctamente
### Base de datos
- Las migraciones crean las tres tablas con sus claves foráneas y `ON DELETE CASCADE`.
- Las claves foráneas están activadas: insertar un `service` con un `device_id` que no existe falla.
- Los seeds cargan los datos de prueba.

### API
- Cada endpoint del contrato devuelve el código y el formato indicados.
- Los datos incorrectos devuelven `400`, los ids que no existen devuelven `404` y un `name` de `device` repetido devuelve `409`, siempre con el formato `{ "error": "mensaje" }`.
- Al borrar un `device` se borran también sus `services` y `maintenances`.

### Interfaz web
- Los tres bloques muestran sus registros en una tabla.
- En los tres bloques se puede crear, editar y borrar, y el borrado pide confirmación.
- Se ven mensajes de éxito y de error, y los formularios se validan antes de enviar.

### Persistencia
- Al parar y volver a arrancar el servidor, los datos siguen ahí.

### Pruebas
- Las pruebas automáticas cubren el CRUD de los tres recursos, los datos incorrectos, los ids que no existen, el `name` repetido y el borrado en cascada, y todas pasan con `npm test`.
- El resultado de ejecutar las pruebas está guardado en `docs/evidencias/resultado-pruebas.txt`.

### Documentación
- Con el `README.md` se puede instalar y ejecutar la aplicación desde cero.

## 7. Checklist de ejecución
### Fase 1. Proyecto y base de datos
- [x] Paso 1: Inicializar el proyecto con `npm init`. Instalar `express`, `knex`, `sqlite3` y `cors`, y como dependencias de desarrollo `nodemon`, `jest` y `supertest`. Crear el `.gitignore` (como mínimo `node_modules/` y `data/`). Añadir en `package.json` los scripts `start` (`"node src/server.js"`), `dev` (`"nodemon src/server.js"`), `test` (`"jest"`), `migrate` (`"knex migrate:latest"`) y `seed` (`"knex seed:run"`).
- [x] Paso 2: Crear `knexfile.js` con los entornos `development` (fichero en `data/`) y `test` (en memoria), y `src/db.js` con la conexión de Knex, activando `PRAGMA foreign_keys = ON` en cada conexión. La carpeta `data/` se crea sola desde `knexfile.js` si no existe cuando el entorno es `development`, tanto al arrancar la aplicación como al ejecutar `npm run migrate`.
- [x] Paso 3: Crear las migraciones de las tres tablas en `db/migrations` y los seeds en `db/seeds`. Ejecutarlos en `development` con `npm run migrate` y `npm run seed`, y comprobar que las tablas y los datos existen.

### Fase 2. Skills
- [x] Paso 4: Crear la skill `rest-endpoints` en `.agent/skills/` con las convenciones para crear endpoints de esta API: estructura de rutas, métodos HTTP, validación de parámetros, tratamiento de errores, formato de las respuestas y códigos de estado del contrato. La skill es una carpeta con un fichero llamado `SKILL.md` (en mayúsculas). El fichero empieza con una sección entre tres guiones (`---`) que contiene `name` y `description`. La `description` explica de forma concreta qué hace la skill y cuándo se usa, porque el agente la lee para decidir si la aplica. Después va el texto en Markdown con las reglas, los pasos y un ejemplo. Si hace falta, una carpeta `resources/` con ficheros de apoyo.
- [x] Paso 5: Crear la skill `crud-interface` en `.agent/skills/` con las convenciones de las interfaces de gestión: formularios de creación y edición, tablas, confirmación antes de borrar, mensajes de éxito y de error, validación de formularios y reutilización de funciones. La skill es una carpeta con un fichero llamado `SKILL.md` (en mayúsculas). El fichero empieza con una sección entre tres guiones (`---`) que contiene `name` y `description`. La `description` explica de forma concreta qué hace la skill y cuándo se usa, porque el agente la lee para decidir si la aplica. Después va el texto en Markdown con las reglas, los pasos y un ejemplo. Si hace falta, una carpeta `resources/` con ficheros de apoyo.

### Fase 3. Backend
- [x] Paso 6: Implementar la capa de servicios (`devices.service.js`, `services.service.js` y `maintenances.service.js`), incluyendo la conversión entre `0` o `1` y `true` o `false`.
- [x] Paso 7: Implementar el middleware de errores, los controladores con sus validaciones, las rutas, `app.js` y `server.js` (puerto 3000), usando la skill `rest-endpoints`.
- [ ] Paso 8: Escribir las pruebas con Jest y Supertest en `tests/` (base de datos en memoria) para todos los endpoints: CRUD de los tres recursos, datos incorrectos (`400`), ids que no existen (`404`), `name` repetido (`409`), `device_id` inexistente y borrado en cascada. Antes de las pruebas se ejecutan las migraciones sobre la base de datos en memoria y se limpian los datos entre pruebas para que no dependan unas de otras. Ejecutarlas con `npm test`, analizar los fallos, corregir el código y repetir hasta que pasen todas. Guardar el resultado de la ejecución en `docs/evidencias/resultado-pruebas.txt`. No pasar al frontend hasta que todas las pruebas pasen.

### Fase 4. Frontend
- [ ] Paso 9: Crear `public/index.html`, `public/css/styles.css`, `public/js/api.js` y `public/js/main.js` según los requisitos del frontend, usando la skill `crud-interface`.
- [ ] Paso 10: Servir `public/` desde Express y comprobar en el navegador que se puede crear, editar y borrar (con confirmación) en los tres bloques, que salen los mensajes y que los datos siguen ahí tras reiniciar el servidor.

### Fase 5. Entrega
- [ ] Paso 11: Escribir el `README.md` con los requisitos, la instalación, cómo ejecutar migraciones y seeds, cómo arrancar la aplicación, cómo ejecutar las pruebas y la estructura del proyecto.
- [ ] Paso 12: Exportar las conversaciones con Antigravity a `docs/conversaciones/` en formato markdown y revisar que son fieles.
- [ ] Paso 13: Revisión final: comprobar cada criterio de la sección 6 y marcar las casillas de la sección 8.

## 8. Requisitos de la actividad y entregables
Requisitos:
- [ ] Requisito 1: PLAN.md con descripción, funcionalidades, tecnologías, arquitectura, modelo de datos y criterios para comprobar que funciona.
- [ ] Requisito 2: al menos una skill personalizada, con una finalidad concreta y reutilizable.
- [ ] Requisito 3: base de datos con al menos tres tablas relacionadas (relaciones, integridad referencial y datos de prueba); API REST con CRUD, métodos HTTP correctos, validación y gestión de errores; interfaz web que consume la API; la aplicación se ejecuta, el CRUD funciona y los datos persisten.
- [ ] Requisito 4: pruebas generadas y ejecutadas con Antigravity (endpoints principales, CRUD y datos incorrectos), corrección de los errores detectados y resultados de la ejecución como evidencia.

Entregables (repositorio Git):
- [ ] Código fuente completo de la aplicación.
- [ ] Scripts de creación de la base de datos o migraciones.
- [ ] README.md con instrucciones de instalación y ejecución.
- [ ] PLAN.md con la planificación del proyecto.
- [ ] Archivos de las skills desarrolladas.
- [ ] Pruebas automatizadas.
- [ ] Evidencias de las interacciones con Antigravity.
