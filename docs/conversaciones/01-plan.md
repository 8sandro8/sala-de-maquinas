# Conversación 01 - Planificación (PLAN.md)

## Usuario

OBJETIVO
Quiero planificar una aplicación web antes de programar nada. En esta primera fase vas a crear el fichero PLAN.md en la raíz del proyecto, solo con las primeras secciones. No escribas código ni instales nada en esta fase.

CONTEXTO
- Es una actividad de 2º de DAM: desarrollo de una aplicación web asistida con IA. Hay que hacer una aplicación web de gestión con base de datos relacional, API REST con CRUD, interfaz web que consuma la API, validación de datos y gestión de errores.
- La aplicación se llama "Sala de Máquinas": un inventario y control de mantenimiento de mi homelab (mis equipos y los servicios que corren en ellos). Es de uso personal.
- La carpeta del proyecto está vacía, solo tiene un repositorio Git recién creado.
- Este plan será la fuente de verdad del proyecto. Lo leerás siempre antes de actuar y lo iremos actualizando a medida que avancemos.

REQUISITOS
Crea PLAN.md en español, con markdown claro y usando exactamente estos títulos:

# Sala de Máquinas

## 0. Reglas para el agente
- Leer siempre este fichero antes de actuar y tomarlo como punto de partida.
- Trabajar solo en la fase o el paso que se pida, sin avanzar al siguiente por su cuenta.
- No pasar a otra fase si las pruebas de la fase actual fallan.
- Si algo no está definido en el plan, preguntar en vez de suponerlo.
- Marcar con [x] los pasos del checklist cuando se completen.
- Escribir comentarios y textos en español, sencillos y naturales, como los escribiría un alumno de 2º de DAM.

## 1. Descripción de la aplicación
Qué es la aplicación y para qué sirve, en pocas líneas. Código modular y siguiendo buenas prácticas de ingeniería de software.

## 2. Funcionalidades que se implementarán
- Gestionar dispositivos del homelab (crear, listar, editar y borrar).
- Gestionar los servicios que corren en cada dispositivo (crear, listar, editar y borrar).
- Gestionar los mantenimientos de cada dispositivo (crear, listar, editar y borrar).
- Un dispositivo puede tener varios servicios y varios mantenimientos.
- Validación de los datos en el servidor y mensajes de error claros.
- Los datos persisten en la base de datos.

## 3. Tecnologías seleccionadas
- Backend: Node.js con Express.
- Base de datos: SQLite (fichero local), con Knex para acceder a ella.
- Frontend: HTML, CSS y JavaScript plano. PROHIBIDO usar frameworks de frontend (React, Vue, Angular, etc.).
- La interfaz consume la API REST con fetch.
- Pruebas automatizadas con Supertest, usando SQLite en memoria.
- Git para el control de versiones.

## 4. Arquitectura propuesta
(pendiente de definir)

## 5. Modelo de datos
(pendiente de definir)

## 6. Criterios para comprobar que la aplicación funciona correctamente
(pendiente de definir)

## 7. Checklist de ejecución
(pendiente de definir)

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

RESTRICCIONES
- Usa solo las tecnologías indicadas. No añadas librerías ni herramientas que no estén en el plan.
- No inventes funcionalidades ni requisitos que no te haya dado.
- Redacta como lo escribiría yo, un alumno de 2º de DAM que sigue las clases: lenguaje sencillo, natural y directo, sin frases grandilocuentes, sin relleno y sin tono de asistente.
- En la sección 8 deja todas las casillas sin marcar.

QUÉ NO HACER
- No escribas código, no instales nada, no hagas commits y no crees otros ficheros.
- No rellenes las secciones 4 a 7: las definiremos en las siguientes fases.

AL TERMINAR
Dime qué has creado y qué suposiciones has hecho, si has hecho alguna. Espera mis instrucciones para la siguiente fase.

---

## Antigravity

He creado el fichero [PLAN.md](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/PLAN.md) en la raíz del proyecto con las secciones 0, 1, 2, 3 y 8 completadas según tus indicaciones, y las secciones 4 a 7 marcadas como `(pendiente de definir)`.

No he hecho suposiciones adicionales: me he limitado estrictamente al contexto, tecnologías, funcionalidades y requisitos que has indicado, sin crear otros ficheros, instalar dependencias ni hacer commits.

Quedo a la espera de tus instrucciones para la siguiente fase.

---

## Usuario

OBJETIVO
Fase 2 del plan. Lee PLAN.md y tómalo como punto de partida. En esta fase vas a definir la arquitectura (sección 4) y el modelo de datos (sección 5), y a hacer dos pequeños ajustes en las secciones 0 y 3. No escribas código, no instales nada y no hagas commits.

CAMBIOS EN PLAN.md

1. Sección 0: sustituye la última regla (la de los comentarios) por estas dos:
- Los nombres del código, de las tablas, de las columnas y de la API van en inglés. Los textos que ve el usuario en la interfaz van en español.
- Comentarios en español, pocos y sencillos, solo los que ayuden a recordar algo importante (por ejemplo, por qué algo se hace de una forma concreta). Nada de comentarios obvios.

2. Sección 3: en las pruebas, añade Jest como framework de pruebas, junto a Supertest.

3. Sección 4. Arquitectura propuesta (pocas líneas y con listas):
- Backend por capas: rutas, controladores y servicios. Las rutas reciben la petición, los controladores comprueban los datos de entrada y devuelven la respuesta, y los servicios hacen la lógica y hablan con la base de datos usando Knex.
- Gestión de errores centralizada en un único middleware. Los errores llevan un código HTTP y un mensaje.
- Estructura de carpetas:
  .
  ├── PLAN.md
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
  ├── public/            (frontend: index.html, css/ y js/)
  ├── tests/
  ├── docs/conversaciones/
  └── .agent/skills/
- Entornos: development (SQLite en un fichero dentro de data/, que no se sube a Git) y test (SQLite en memoria).
- Aviso: "services" es a la vez una tabla (los servicios del homelab) y la capa de lógica. Para no confundirlos, los ficheros de la capa se llaman devices.service.js, services.service.js y maintenances.service.js.

4. Sección 5. Modelo de datos: tres tablas relacionadas, cada

---

## Antigravity

He leído [PLAN.md](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/PLAN.md), pero tu mensaje se cortó justo en el punto 4:

`4. Sección 5. Modelo de datos: tres tablas relacionadas, cada`

Siguiendo la regla de preguntar en vez de suponer lo que no está definido, no he modificado todavía el fichero. Envíame la definición completa de la sección 5 (y cualquier otro detalle que faltara del mensaje) para aplicarlo todo junto en [PLAN.md](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/PLAN.md).

---

## Usuario

OBJETIVO
Fase 2 del plan. Lee PLAN.md y tómalo como punto de partida. En esta fase vas a definir la arquitectura (sección 4) y el modelo de datos (sección 5), y a hacer dos pequeños ajustes en las secciones 0 y 3. No escribas código, no instales nada y no hagas commits.

CAMBIOS EN PLAN.md

1. Sección 0: sustituye la última regla (la de los comentarios) por estas dos:
- Los nombres del código, de las tablas, de las columnas y de la API van en inglés. Los textos que ve el usuario en la interfaz van en español.
- Comentarios en español, pocos y sencillos, solo los que ayuden a recordar algo importante (por ejemplo, por qué algo se hace de una forma concreta). Nada de comentarios obvios.

2. Sección 3: en las pruebas, añade Jest como framework de pruebas, junto a Supertest.

3. Sección 4. Arquitectura propuesta (pocas líneas y con listas):
- Backend por capas: rutas, controladores y servicios. Las rutas reciben la petición, los controladores comprueban los datos de entrada y devuelven la respuesta, y los servicios hacen la lógica y hablan con la base de datos usando Knex.
- Gestión de errores centralizada en un único middleware. Los errores llevan un código HTTP y un mensaje.
- Estructura de carpetas:
  .
  ├── PLAN.md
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
  ├── public/            (frontend: index.html, css/ y js/)
  ├── tests/
  ├── docs/conversaciones/
  └── .agent/skills/
- Entornos: development (SQLite en un fichero dentro de data/, que no se sube a Git) y test (SQLite en memoria).
- Aviso: "services" es a la vez una tabla (los servicios del homelab) y la capa de lógica. Para no confundirlos, los ficheros de la capa se llaman devices.service.js, services.service.js y maintenances.service.js.

4. Sección 5. Modelo de datos: tres tablas relacionadas, cada una en una tabla markdown con las columnas "Columna", "Tipo" y "Notas".

Tabla devices:
- id: integer, clave primaria autoincremental.
- name: text, obligatorio y único.
- type: text, obligatorio. Valores permitidos: server, nas, router, switch, other.
- location: text, opcional.
- ip_address: text, opcional.
- is_active: integer (0 o 1), por defecto 1.
- created_at: datetime, por defecto la fecha actual.

Tabla services:
- id: integer, clave primaria autoincremental.
- device_id: integer, clave foránea a devices.id, obligatorio, con ON DELETE CASCADE.
- name: text, obligatorio.
- port: integer, opcional, entre 1 y 65535.
- description: text, opcional.
- is_running: integer (0 o 1), por defecto 1.
- created_at: datetime, por defecto la fecha actual.

Tabla maintenances:
- id: integer, clave primaria autoincremental.
- device_id: integer, clave foránea a devices.id, obligatorio, con ON DELETE CASCADE.
- type: text, obligatorio. Valores permitidos: update, cleaning, backup, repair, other.
- description: text, obligatorio.
- maintenance_date: text en formato YYYY-MM-DD, obligatorio.
- is_done: integer (0 o 1), por defecto 0.
- created_at: datetime, por defecto la fecha actual.

Relaciones: un device tiene muchos services y muchas maintenances. Si se borra un device, se borran también sus services y maintenances.

Notas de SQLite que deben quedar escritas en la sección:
- SQLite no tiene tipo booleano: is_active, is_running e is_done son enteros 0 o 1, y se convierten a true o false en la capa de servicios.
- SQLite no activa las claves foráneas por defecto: hay que activarlas en cada conexión con PRAGMA foreign_keys = ON.
- Las fechas se guardan como texto en formato YYYY-MM-DD.

Datos de prueba (seeds): 3 dispositivos (por ejemplo un NAS, un servidor y un router), 2 o 3 servicios en los dispositivos donde tenga sentido y 4 o 5 mantenimientos repartidos entre ellos.

RESTRICCIONES
- No toques las secciones 6, 7 y 8 ni marques ninguna casilla.
- No inventes tablas, campos ni tecnologías distintas a las indicadas.
- Redacta de forma sencilla y directa, como lo escribiría un alumno de 2º de DAM.

AL TERMINAR
Dime qué has cambiado y qué suposiciones has hecho, si has hecho alguna. Espera mis instrucciones para la siguiente fase.

---

## Antigravity

He actualizado [PLAN.md](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/PLAN.md) con los cambios de la Fase 2:

- **Sección 0**: sustituida la última regla por las dos reglas sobre idiomas de nombres/textos y estilo de comentarios.
- **Sección 3**: añadido Jest junto a Supertest para las pruebas automatizadas.
- **Sección 4**: definida la arquitectura por capas, la gestión de errores centralizada, la estructura de carpetas, los entornos (`development` y `test`) y la aclaración sobre los nombres de los ficheros `.service.js`.
- **Sección 5**: definidas las tablas `devices`, `services` y `maintenances` en formato tabla markdown (`Columna`, `Tipo`, `Notas`), sus relaciones, las notas específicas de SQLite y los datos de prueba (`seeds`).
- **Secciones 6, 7 y 8**: sin cambios y con todas las casillas sin marcar.

No he hecho ninguna suposición adicional ni he creado código, instalado dependencias ni realizado commits. Quedo a la espera de tus instrucciones para la siguiente fase.

---

## Usuario

OBJETIVO
Fase 3 del plan. Lee PLAN.md y tómalo como punto de partida. En esta fase vas a añadir a la sección 4 el contrato de la API y los requisitos del frontend, y a corregir un detalle del árbol de carpetas. No escribas código, no instales nada y no hagas commits.

CAMBIOS EN PLAN.md (solo en la sección 4)

1. En el árbol de carpetas, añade la carpeta data/ (base de datos de development, no se sube a Git).

2. Añade al final de la sección 4 una subsección "### Contrato de la API":
- La API devuelve siempre JSON. Los campos van en inglés y los mensajes de error en español.
- Los campos is_active, is_running e is_done se envían y se reciben como true o false. La conversión a 0 o 1 se hace en la capa de servicios.
- Los errores tienen siempre este formato: { "error": "mensaje" }.
- Hay tres recursos: devices, services y maintenances. Para cada uno existen estos endpoints, sustituyendo {resource} por el nombre del recurso:

| Método | Ruta | Respuesta correcta | Errores posibles |
| --- | --- | --- | --- |
| GET | /api/{resource} | 200 con una lista | ninguno |
| GET | /api/{resource}/:id | 200 con el registro | 400 id no válido, 404 no existe |
| POST | /api/{resource} | 201 con el registro creado | 400 datos no válidos, 409 name repetido (solo devices) |
| PUT | /api/{resource}/:id | 200 con el registro actualizado | 400, 404, 409 (solo devices) |
| DELETE | /api/{resource}/:id | 204 sin contenido | 400 id no válido, 404 no existe |

- La lista de services y la de maintenances aceptan el filtro opcional ?device_id=.
- Validaciones: los campos obligatorios deben venir informados; type solo admite los valores permitidos de la sección 5; port debe estar entre 1 y 65535; maintenance_date debe ser una fecha válida en formato YYYY-MM-DD; en services y maintenances, device_id debe corresponder a un device que exista (si no, 400); el id de la URL debe ser un entero (si no, 400).
- Un device con un name que ya existe devuelve 409.
- Los PUT actualizan todos los campos editables del recurso.

3. Añade después una subsección "### Requisitos del frontend":
- Una sola página (public/index.html) con tres bloques: dispositivos, servicios y mantenimientos. Ficheros: public/css/styles.css, public/js/api.js (llamadas a la API con fetch) y public/js/main.js (pintar la interfaz).
- Cada bloque muestra los registros en una tabla con botones para editar y borrar, y un formulario para crear y editar (el mismo formulario sirve para las dos cosas).
- Al borrar hay que pedir confirmación antes.
- Mensajes de éxito y de error visibles en la página, usando los mensajes que devuelve la API.
- Validación de los formularios en el navegador antes de enviar (campos obligatorios, port y fecha).
- En los formularios de services y maintenances, el dispositivo se elige en una lista desplegable, y en las tablas se muestra el nombre del dispositivo.
- Funciones reutilizables para no repetir el mismo código en los tres bloques.
- Las llamadas a la API usan fetch con async/await.
- Todos los textos de la interfaz van en español.

RESTRICCIONES
- No toques ninguna otra sección ni marques ninguna casilla.
- No inventes endpoints, campos ni tecnologías que no estén en este mensaje o en el plan.
- Redacta de forma sencilla y directa, como lo escribiría un alumno de 2º de DAM.

AL TERMINAR
Dime qué has cambiado y qué suposiciones has hecho, si has hecho alguna. Espera mis instrucciones para la siguiente fase.

---

## Antigravity

He actualizado la sección 4 de [PLAN.md](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/PLAN.md) con los cambios de la Fase 3:

- Añadida la carpeta `data/` al árbol de estructura de carpetas.
- Añadida la subsección `### Contrato de la API` al final de la sección 4, con el formato de respuestas/errores, la tabla de endpoints para `devices`, `services` y `maintenances`, los filtros, las validaciones y el comportamiento de `PUT` y `409`.
- Añadida la subsección `### Requisitos del frontend` con los ficheros de `public/`, la estructura de bloques, la gestión de formularios/tablas, confirmaciones, mensajes, validaciones en el navegador, uso de `fetch` con `async/await` y textos en español.

No he tocado ninguna otra sección, no he marcado casillas, no he hecho suposiciones adicionales y no he creado código ni instalado nada. Quedo a la espera de tus instrucciones para la siguiente fase.

---

## Usuario

OBJETIVO
Fase 4 del plan. Lee PLAN.md y tómalo como punto de partida. En esta fase vas a rellenar la sección 6 (criterios para comprobar que la aplicación funciona) y la sección 7 (checklist de ejecución). No escribas código, no instales nada y no hagas commits.

CAMBIOS EN PLAN.md

1. Sección 6. Escríbela como una lista de criterios que se puedan comprobar, agrupados con estos subtítulos:

Base de datos
- Las migraciones crean las tres tablas con sus claves foráneas y ON DELETE CASCADE.
- Las claves foráneas están activadas: insertar un service con un device_id que no existe falla.
- Los seeds cargan los datos de prueba.

API
- Cada endpoint del contrato devuelve el código y el formato indicados.
- Los datos incorrectos devuelven 400, los ids que no existen devuelven 404 y un name de device repetido devuelve 409, siempre con el formato { "error": "mensaje" }.
- Al borrar un device se borran también sus services y maintenances.

Interfaz web
- Los tres bloques muestran sus registros en una tabla.
- En los tres bloques se puede crear, editar y borrar, y el borrado pide confirmación.
- Se ven mensajes de éxito y de error, y los formularios se validan antes de enviar.

Persistencia
- Al parar y volver a arrancar el servidor, los datos siguen ahí.

Pruebas
- Las pruebas automáticas cubren el CRUD de los tres recursos, los datos incorrectos, los ids que no existen, el name repetido y el borrado en cascada, y todas pasan con npm test.
- El resultado de ejecutar las pruebas está guardado en docs/evidencias/resultado-pruebas.txt.

Documentación
- Con el README.md se puede instalar y ejecutar la aplicación desde cero.

2. Sección 7. Escríbela como un checklist con casillas [ ], dividido en fases con estos pasos. Redáctalos como instrucciones directas:

Fase 1. Proyecto y base de datos
- [ ] Paso 1: Inicializar el proyecto con npm init. Instalar express, knex, sqlite3 y cors, y como dependencias de desarrollo nodemon, jest y supertest. Crear el .gitignore (como mínimo node_modules/ y data/). Añadir en package.json los scripts start, dev y test.
- [ ] Paso 2: Crear knexfile.js con los entornos development (fichero en data/) y test (en memoria), y src/db.js con la conexión de Knex, activando PRAGMA foreign_keys = ON en cada conexión.
- [ ] Paso 3: Crear las migraciones de las tres tablas en db/migrations y los seeds en db/seeds. Ejecutarlos en development y comprobar que las tablas y los datos existen.

Fase 2. Skills
- [ ] Paso 4: Crear la skill rest-endpoints en .agent/skills/ con las convenciones para crear endpoints de esta API: estructura de rutas, métodos HTTP, validación de parámetros, tratamiento de errores, formato de las respuestas y códigos de estado del contrato.
- [ ] Paso 5: Crear la skill crud-interface en .agent/skills/ con las convenciones de las interfaces de gestión: formularios de creación y edición, tablas, confirmación antes de borrar, mensajes de éxito y de error, validación de formularios y reutilización de funciones.

Fase 3. Backend
- [ ] Paso 6: Implementar la capa de servicios (devices.service.js, services.service.js y maintenances.service.js), incluyendo la conversión entre 0 o 1 y true o false.
- [ ] Paso 7: Implementar el middleware de errores, los controladores con sus validaciones, las rutas, app.js y server.js (puerto 3000), usando la skill rest-endpoints.
- [ ] Paso 8: Escribir las pruebas con Jest y Supertest en tests/ (base de datos en memoria) para todos los endpoints: CRUD de los tres recursos, datos incorrectos (400), ids que no existen (404), name repetido (409), device_id inexistente y borrado en cascada. Ejecutarlas con npm test, analizar los fallos, corregir el código y repetir hasta que pasen todas. Guardar el resultado de la ejecución en docs/evidencias/resultado-pruebas.txt. No pasar al frontend hasta que todas las pruebas pasen.

Fase 4. Frontend
- [ ] Paso 9: Crear public/index.html, public/css/styles.css, public/js/api.js y public/js/main.js según los requisitos del frontend, usando la skill crud-interface.
- [ ] Paso 10: Servir public/ desde Express y comprobar en el navegador que se puede crear, editar y borrar (con confirmación) en los tres bloques, que salen los mensajes y que los datos siguen ahí tras reiniciar el servidor.

Fase 5. Entrega
- [ ] Paso 11: Escribir el README.md con los requisitos, la instalación, cómo ejecutar migraciones y seeds, cómo arrancar la aplicación, cómo ejecutar las pruebas y la estructura del proyecto.
- [ ] Paso 12: Exportar las conversaciones con Antigravity a docs/conversaciones/ en formato markdown y revisar que son fieles.
- [ ] Paso 13: Revisión final: comprobar cada criterio de la sección 6 y marcar las casillas de la sección 8.

3. En el árbol de carpetas de la sección 4, añade docs/evidencias/ (resultado de las pruebas).

RESTRICCIONES
- Solo puedes tocar las secciones 6 y 7 y el árbol de carpetas de la sección 4. No marques ninguna casilla.
- No inventes tecnologías ni pasos que no estén en este mensaje o en el plan.
- Redacta de forma sencilla y directa, como lo escribiría un alumno de 2º de DAM.

AL TERMINAR
Dime qué has cambiado y qué suposiciones has hecho, si has hecho alguna. Espera mis instrucciones para la siguiente fase.

---

## Antigravity

He actualizado [PLAN.md](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/PLAN.md) con los cambios de la Fase 4:

- **Sección 4 (árbol de carpetas)**: añadida la carpeta `docs/evidencias/` (resultado de las pruebas) junto a `docs/conversaciones/`.
- **Sección 6**: definidos los criterios de comprobación agrupados en Base de datos, API, Interfaz web, Persistencia, Pruebas y Documentación.
- **Sección 7**: definido el checklist de ejecución dividido en 5 fases y 13 pasos sin marcar (`[ ]`).
- **Sección 8**: sin cambios y con todas las casillas sin marcar.

No he hecho suposiciones adicionales ni he creado código, instalado dependencias ni realizado commits. Quedo a la espera de tus instrucciones para la siguiente fase.

---

## Usuario

OBJETIVO
Fase 5 del plan: un último ajuste y la revisión completa. Lee PLAN.md y tómalo como punto de partida. No escribas código, no instales nada y no hagas commits.

CAMBIO EN PLAN.md
En la sección 7, añade este texto al final del Paso 4 y también al final del Paso 5:
"La skill es una carpeta con un fichero llamado skill.md. El fichero empieza con una sección entre tres guiones (---) que contiene name y description. La description explica de forma concreta qué hace la skill y cuándo se usa, porque el agente la lee para decidir si la aplica. Después va el texto en Markdown con las reglas, los pasos y un ejemplo. Si hace falta, una carpeta resources/ con ficheros de apoyo."
No cambies nada más del plan.

REVISIÓN
Cuando hayas hecho el cambio, revisa todo PLAN.md y dime, sin modificar nada más, si encuentras alguno de estos problemas:
1. Contradicciones entre secciones.
2. Nombres de ficheros, carpetas, tablas, columnas o endpoints que no coincidan entre secciones.
3. Cosas del contrato de la API que no encajen con el modelo de datos.
4. Pasos del checklist que dependan de algo que no esté definido en el plan.
5. Criterios de la sección 6 que no tengan ningún paso en la sección 7 que los cubra.
Dame una lista numerada y breve. Si no hay problemas, dímelo.

QUÉ NO HACER
No corrijas nada de lo que encuentres en la revisión sin preguntarme antes. No marques ninguna casilla.

---

## Antigravity

He añadido el texto indicado al final del Paso 4 y del Paso 5 en la sección 7 de [PLAN.md](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/PLAN.md), sin tocar ninguna otra parte del fichero.

### Revisión de `PLAN.md`

1. **Contradicciones entre secciones:**
   - En la **sección 3** no se mencionan `cors` ni `nodemon`, pero en la **sección 7 (Paso 1)** sí se indica instalarlos.
   - En la **sección 5 (Notas de SQLite)** se dice que las fechas se guardan como texto `YYYY-MM-DD`, mientras que la columna `created_at` de las tres tablas figura como tipo `datetime`.

2. **Nombres que no coinciden entre secciones:**
   - `README.md` aparece en las secciones 6, 7 (Paso 11) y 8, pero falta en el árbol de carpetas de la **sección 4**.
   - El resto de nombres de ficheros, carpetas, tablas, columnas y endpoints coinciden entre secciones.

3. **Contrato de la API vs. modelo de datos:**
   - La tabla de endpoints indica que `GET /api/{resource}` no tiene errores posibles, pero `services` y `maintenances` aceptan `?device_id=` y no se especifica qué ocurre si ese parámetro no es un entero válido (por ejemplo, si devuelve `400` o se ignora).
   - El contrato dice que `PUT` actualiza todos los campos editables, pero no detalla qué pasa si falta un campo opcional en la petición (si se queda en `null` o mantiene valor) ni enumera explícitamente que `id` y `created_at` no son editables.

4. **Pasos del checklist que dependen de algo no definido:**
   - En el **Paso 1** se piden los scripts `start`, `dev` y `test` en `package.json`, pero no se especifican sus comandos exactos (aunque se deducen de Node, `nodemon` y `jest`).
   - En el **Paso 3** se pide ejecutar migraciones y seeds, pero no se indica si se hará con `npx knex` directamente o añadiendo scripts en `package.json`.

5. **Criterios de la sección 6 sin paso en la sección 7:**
   - Ninguno: todos los criterios de la sección 6 están cubiertos por al menos un paso de la sección 7.

No he corregido ninguno de estos puntos ni he marcado casillas. Dime si quieres ajustar alguno antes de pasar a la implementación.

---

## Usuario

OBJETIVO
Fase 5b: aplicar las correcciones de la revisión. Lee PLAN.md. No escribas código, no instales nada y no hagas commits. Haz solo los cambios de este mensaje.

CAMBIOS EN PLAN.md

1. Sección 3: añade a la lista "cors (para la API)" y "nodemon (reinicia el servidor en desarrollo)".

2. Sección 4, árbol de carpetas: añade README.md en la raíz, junto a PLAN.md.

3. Sección 4, Contrato de la API:
- Añade: si el filtro ?device_id= no es un entero, la lista devuelve 400.
- Sustituye la línea de los PUT por: "Un PUT funciona como un POST sobre un id que existe: se validan los mismos campos. Los campos opcionales que no se envían se guardan como null y los booleanos que no se envían toman su valor por defecto. Los campos id y created_at no se pueden modificar."
- En la tabla, en la fila de GET /api/{resource}, cambia "ninguno" por "400 si ?device_id= no es un entero (solo services y maintenances)".

4. Sección 5, Notas de SQLite: en la nota de las fechas, aclara que se refiere a maintenance_date, y que created_at lo genera la base de datos con la fecha actual.

5. Sección 7:
- Paso 1: concreta los scripts de package.json: start = "node src/server.js", dev = "nodemon src/server.js", test = "jest", migrate = "knex migrate:latest" y seed = "knex seed:run".
- Paso 3: cambia para que migraciones y seeds se ejecuten con "npm run migrate" y "npm run seed".
- Paso 8: añade que, antes de las pruebas, se ejecutan las migraciones sobre la base de datos en memoria, y que se limpian los datos entre pruebas para que no dependan unas de otras.

RESTRICCIONES
- No toques nada más del plan y no marques ninguna casilla.
- Redacta de forma sencilla y directa.

AL TERMINAR
Dime qué has cambiado. Espera mis instrucciones.

---

## Antigravity

He aplicado las correcciones en [PLAN.md](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/PLAN.md):

- **Sección 3**: añadidos `cors (para la API)` y `nodemon (reinicia el servidor en desarrollo)`.
- **Sección 4 (árbol de carpetas)**: añadido `README.md` en la raíz junto a `PLAN.md`.
- **Sección 4 (Contrato de la API)**:
  - Actualizada la fila `GET /api/{resource}` en la tabla para indicar `400 si ?device_id= no es un entero (solo services y maintenances)`.
  - Añadido que si el filtro `?device_id=` no es un entero, la lista devuelve `400`.
  - Sustituida la regla de los `PUT` por la nueva especificación sobre validación, campos opcionales como `null`, booleanos por defecto e inmutabilidad de `id` y `created_at`.
- **Sección 5 (Notas de SQLite)**: aclarado que `maintenance_date` se guarda como texto en formato `YYYY-MM-DD` y que `created_at` lo genera la base de datos con la fecha actual.
- **Sección 7**:
  - **Paso 1**: concretados los scripts de `package.json` (`start`, `dev`, `test`, `migrate` y `seed`).
  - **Paso 3**: indicado que las migraciones y seeds se ejecutan con `npm run migrate` y `npm run seed`.
  - **Paso 8**: añadido que antes de las pruebas se ejecutan las migraciones sobre la base de datos en memoria y que los datos se limpian entre pruebas.

No he tocado ninguna otra parte del plan ni he marcado ninguna casilla. Quedo a la espera de tus instrucciones.
