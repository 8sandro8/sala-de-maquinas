# Conversación 02 - Fase 1: Proyecto y base de datos

## Usuario

OBJETIVO
Ejecutar los pasos 1 y 2 de la sección 7 de PLAN.md (Fase 1: proyecto y base de datos). Nada más.

CONTEXTO
- Lee PLAN.md entero antes de actuar. Es la fuente de verdad del proyecto y la sección 0 tiene las reglas que debes cumplir.
- La carpeta es un repositorio Git que ya tiene un commit con PLAN.md y docs/.

REQUISITOS
1. Haz el Paso 1 tal como está escrito en el plan.
2. Haz el Paso 2 tal como está escrito en el plan. Además, como data/ no se sube a Git, la carpeta data/ tiene que crearse sola si no existe cuando se arranque con el entorno development. Añade esa frase al final del Paso 2 en PLAN.md.
3. Cuando termines cada paso, márcalo con [x] en PLAN.md.
4. Comprueba de verdad que funciona: que npm install ha terminado sin errores, que package.json tiene las dependencias y los cinco scripts, y que la conexión de src/db.js funciona (por ejemplo, ejecutando una consulta sencilla desde la línea de comandos, sin dejar ficheros de prueba).

RESTRICCIONES
- No hagas el Paso 3 ni ningún otro paso.
- No instales nada que no esté en el Paso 1.
- Código simple, como el de un alumno de 2º de DAM. Comentarios en español, pocos, solo los que ayuden a recordar algo importante.
- Si npm install falla (por ejemplo con sqlite3), para y cuéntame el error exacto antes de buscar otra solución.

QUÉ NO HACER
No hagas commits y no toques nada fuera de la carpeta de este proyecto.

AL TERMINAR
Dime qué ficheros has creado o modificado, qué comandos has ejecutado y el resultado real de cada comprobación. Dime también qué has supuesto, si has supuesto algo. Espera mis instrucciones.

## Antigravity

### Comandos ejecutados

- `ls -la && node -v && npm -v` (código 0):
```text
total 28
drwxr-xr-x. 4 sandro sandro  4096 dic  2 10:13 .
dr-xr-xr-x. 3 sandro sandro    60 dic  2 10:19 ..
drwxr-xr-x. 3 sandro sandro  4096 dic  2 10:13 docs
drwxr-xr-x. 7 sandro sandro  4096 dic  2 10:17 .git
-rw-r--r--. 1 sandro sandro 15769 dic  2 10:10 PLAN.md
v22.23.1
10.9.8
```

- `npm init -y` (código 0):
```text
Wrote to /mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/package.json:

{
  "name": "sos",
  "version": "1.0.0",
  "description": "",
  "main": "index.js",
  "directories": {
    "doc": "docs"
  },
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "keywords": [],
  "author": "",
  "license": "ISC"
}
```

- `npm install express knex sqlite3 cors` (lanzado en segundo plano, quedó colgado en sandbox).

Estoy instalando las dependencias de producción (`express`, `knex`, `sqlite3`, `cors`) y esperando a que termine el comando.

## Antigravity

### Comandos ejecutados

- `npm install express knex sqlite3 cors` (fuera del sandbox, código 0):
```text
npm warn deprecated prebuild-install@7.1.3: No longer maintained. Please contact the author of the relevant native addon; alternatives are available.

added 142 packages, and audited 143 packages in 4s

46 packages are looking for funding
  run `npm fund` for details

1 high severity vulnerability

To address all issues, run:
  npm audit fix

Run `npm audit` for details.
```

- `npm install -D nodemon jest supertest` (fuera del sandbox, código 0):
```text
npm warn deprecated glob@10.5.0: Old versions of glob are not supported, and contain widely publicized security vulnerabilities, which have been fixed in the current version. Please update. Support for old versions may be purchased (at exorbitant rates) by contacting i@izs.me

added 304 packages, and audited 447 packages in 13s

100 packages are looking for funding
  run `npm fund` for details

20 vulnerabilities (19 moderate, 1 high)

To address all issues, run:
  npm audit fix

Run `npm audit` for details.
```

- `node -e "const db = require('./src/db'); Promise.all([db.raw('SELECT 1 + 1 AS resultado'), db.raw('PRAGMA foreign_keys')]).then(([res, fk]) => { console.log('dev:', res, fk); return db.destroy(); }).catch(err => { console.error(err); process.exit(1); });"` (código 0):
```text
dev: [ { resultado: 2 } ] [ { foreign_keys: 1 } ]
```

- `NODE_ENV=test node -e "const db = require('./src/db'); Promise.all([db.raw('SELECT 1 + 1 AS resultado'), db.raw('PRAGMA foreign_keys')]).then(([res, fk]) => { console.log('test:', res, fk); return db.destroy(); }).catch(err => { console.error(err); process.exit(1); });"` (código 0):
```text
test: [ { resultado: 2 } ] [ { foreign_keys: 1 } ]
```

- `git status -s` (código 0):
```text
 M PLAN.md
?? .gitignore
?? knexfile.js
?? package-lock.json
?? package.json
?? src/
```

Se han completado los **pasos 1 y 2** de la sección 7 de [PLAN.md](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/PLAN.md).

### Ficheros creados y modificados
- [package.json](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/package.json) (creado): inicializado con `npm init -y`, con las dependencias (`cors`, `express`, `knex`, `sqlite3`), dependencias de desarrollo (`jest`, `nodemon`, `supertest`) y los cinco scripts (`start`, `dev`, `test`, `migrate`, `seed`).
- `package-lock.json` (creado): generado por `npm install`.
- [.gitignore](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/.gitignore) (creado): incluye `node_modules/` y `data/`.
- [knexfile.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/knexfile.js) (creado): configura los entornos `development` (fichero SQLite en `data/homelab.sqlite3`) y `test` (`:memory:`), con `PRAGMA foreign_keys = ON` en `pool.afterCreate` y las rutas de `db/migrations` y `db/seeds`.
- [src/db.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/src/db.js) (creado): inicializa Knex según `NODE_ENV` (por defecto `development`) y crea la carpeta `data/` si no existe en `development`.
- [PLAN.md](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/PLAN.md#L174-L175) (modificado): marcados con `[x]` los pasos 1 y 2, y añadida al final del Paso 2 la frase sobre la creación automática de `data/` en `development`.

### Comandos ejecutados y resultados reales
1. `npm init -y`: código de salida `0`. Creó `package.json`.
2. `npm install express knex sqlite3 cors`: en el primer intento en sandbox quedó colgado por falta de red; se canceló y se ejecutó fuera del sandbox con código de salida `0` (`added 142 packages, and audited 143 packages in 4s`).
3. `npm install -D nodemon jest supertest`: ejecutado fuera del sandbox, código de salida `0` (`added 304 packages, and audited 447 packages in 13s`).
4. Comprobación de [src/db.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/src/db.js) en `development`:
   - `node -e "const db = require('./src/db'); Promise.all([db.raw('SELECT 1 + 1 AS resultado'), db.raw('PRAGMA foreign_keys')]).then(([res, fk]) => { console.log('dev:', res, fk); return db.destroy(); })..."`
   - Código de salida `0`. Salida: `dev: [ { resultado: 2 } ] [ { foreign_keys: 1 } ]` (y creó `data/homelab.sqlite3`).
5. Comprobación de [src/db.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/src/db.js) en `test`:
   - `NODE_ENV=test node -e "..."`
   - Código de salida `0`. Salida: `test: [ { resultado: 2 } ] [ { foreign_keys: 1 } ]`.
6. `git status -s`: código de salida `0`. Muestra únicamente `M PLAN.md` y como no seguidos `.gitignore`, `knexfile.js`, `package-lock.json`, `package.json` y `src/` (confirmando que `node_modules/` y `data/` quedan ignorados).

### Suposiciones realizadas
- Nombre del fichero SQLite en `development`: [PLAN.md](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/PLAN.md) indica «fichero en `data/`» sin concretar el nombre, así que he usado `data/homelab.sqlite3`.
- Creación de `data/`: se realiza en [src/db.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/src/db.js) cuando `NODE_ENV` es `development` (o no está definido). Si en el Paso 3 se ejecuta `npm run migrate` antes de haber ejecutado `src/db.js` alguna vez, Knex leerá `knexfile.js` directamente; como ahora `data/` ya existe tras la prueba, funcionará, aunque en una clonación limpia del repo habría que tenerlo en cuenta si se ejecuta `npm run migrate` antes de arrancar la app.

Quedo a la espera de tus instrucciones para continuar con el Paso 3.

## Usuario

OBJETIVO
Pequeño ajuste del Paso 2. Lee PLAN.md.

PROBLEMA
Ahora data/ se crea en src/db.js, pero "npm run migrate" usa knexfile.js sin pasar por db.js. En un clon limpio del repositorio, migrate fallaría porque data/ no existe.

CAMBIOS
1. Mueve la creación de data/ a knexfile.js, solo para el entorno development, de forma que valga tanto para src/db.js como para los comandos de knex. Quita de src/db.js lo que quede duplicado.
2. Actualiza la frase que añadiste al final del Paso 2 en PLAN.md: que diga que data/ se crea sola desde knexfile.js, tanto al arrancar la aplicación como al ejecutar npm run migrate.
3. Comprueba que en el entorno test el pool de conexiones es de una sola conexión (min 1, max 1), porque cada conexión a :memory: es una base de datos distinta. Si no lo es, ponlo explícito en knexfile.js con un comentario de una línea que explique por qué.

COMPROBACIÓN
Borra la carpeta data/ de este proyecto (solo tiene la base de datos de prueba, vacía) y comprueba que al cargar knexfile.js en development vuelve a crearse, y que en test no se crea. Dime el resultado real.

RESTRICCIONES
No hagas el Paso 3, no hagas commits y no toques nada más. Código simple y comentarios en español, pocos.

AL TERMINAR
Dime qué has cambiado, el resultado de la comprobación y qué has supuesto. Espera mis instrucciones.

## Antigravity

### Comandos ejecutados

- `rm -rf data && NODE_ENV=test node -e "const fs = require('fs'); const cfg = require('./knexfile'); console.log('test pool min/max:', cfg.test.pool.min, cfg.test.pool.max); console.log('data existe en test:', fs.existsSync('./data'));"` (código 0):
```text
test pool min/max: 1 1
data existe en test: false
```

- `node -e "const fs = require('fs'); require('./knexfile'); console.log('data existe en development:', fs.existsSync('./data'));"` (código 0):
```text
data existe en development: true
```

- `node -e "const db = require('./src/db'); db.raw('SELECT 1 + 1 AS resultado').then(r => { console.log('dev db:', r); return db.destroy(); });" && NODE_ENV=test node -e "const db = require('./src/db'); db.raw('SELECT 1 + 1 AS resultado').then(r => { console.log('test db:', r); return db.destroy(); });"` (código 0):
```text
dev db: [ { resultado: 2 } ]
test db: [ { resultado: 2 } ]
```

Ajuste del Paso 2 completado.

### Qué he cambiado
- [knexfile.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/knexfile.js):
  - Movida la creación de `data/` (cuando `NODE_ENV` es `development` o no está definido) al inicio del fichero, de modo que funciona tanto desde [src/db.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/src/db.js) como al ejecutar `npm run migrate` o `npm run seed`.
  - Añadido `min: 1` y `max: 1` al `pool` del entorno `test` con el comentario: `// Una sola conexión porque cada conexión a :memory: es una base de datos distinta`.
- [src/db.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/src/db.js): eliminada la creación duplicada de `data/` (y los `require` de `fs` y `path` que ya no necesitaba).
- [PLAN.md](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/PLAN.md#L175): actualizada la frase final del Paso 2 indicando que `data/` se crea sola desde `knexfile.js` si no existe en `development`, tanto al arrancar la aplicación como al ejecutar `npm run migrate`.

### Resultado real de las comprobaciones
1. Se borró `data/` (`rm -rf data`) y se cargó `knexfile.js` con `NODE_ENV=test`:
   - `test pool min/max: 1 1`
   - `data existe en test: false`
2. Se cargó `knexfile.js` en `development` (sin `NODE_ENV`):
   - `data existe en development: true`
3. Se comprobó que [src/db.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/src/db.js) sigue funcionando en ambos entornos:
   - `dev db: [ { resultado: 2 } ]`
   - `test db: [ { resultado: 2 } ]`

### Suposiciones realizadas
- Se asume que en `test` se ejecuta con `NODE_ENV=test` (como hace Jest por defecto), ya que la comprobación en `knexfile.js` usa `process.env.NODE_ENV || 'development'` para decidir si crea `data/`. Si se ejecutara `npx knex ... --env test` sin `NODE_ENV=test`, se crearía `data/` al cargar `knexfile.js`.

Quedo a la espera de tus instrucciones.

## Usuario

Si ya has empezado el Paso 3 con un mensaje anterior, este mensaje lo sustituye: revisa lo que hayas hecho y ajústalo a esto.

OBJETIVO
Paso 3 del checklist de PLAN.md (Fase 1): crear las migraciones de Knex de las 3 tablas y los seeds con datos de prueba.

CONTEXTO
- Proyecto "Sala de Máquinas": Node.js + Express + SQLite con Knex.
- Pasos 1 y 2 hechos: package.json con los scripts migrate y seed, knexfile.js (migraciones en db/migrations, seeds en db/seeds, PRAGMA foreign_keys = ON en cada conexión) y src/db.js.
- La fuente de verdad es PLAN.md. Lee la sección 5 (modelo de datos, incluidos relaciones y datos de prueba), la sección 6 (criterios de base de datos) y el Paso 3 del checklist.

REQUISITOS
1. Crea una migración por tabla con `npx knex migrate:make` (devices, services, maintenances), en ese orden por las claves foráneas.
2. Sigue la sección 5 al pie de la letra: nombres, tipos, obligatorios, UNIQUE, valores por defecto, `created_at` con la fecha actual, y `device_id` obligatorio con clave foránea a `devices.id` y `ON DELETE CASCADE`. No añadas ni quites columnas.
3. Añade también en la base de datos los valores permitidos de `type` (devices y maintenances), el rango de `port` (1 a 65535) y que `is_active`, `is_running` e `is_done` sean 0 o 1 (restricciones CHECK).
4. Cada migración tiene up y down. El down borra las tablas en orden inverso para que no falle con las claves foráneas activadas.
5. Seeds en db/seeds, con las cantidades de la sección 5: 3 dispositivos (por ejemplo un NAS, un servidor y un router), 2 o 3 servicios y 4 o 5 mantenimientos. Primero borran los datos (de hijo a padre) y luego insertan (de padre a hijo), para poder ejecutarlos varias veces sin errores. Los datos tienen que cumplir todas las restricciones.
6. Ejecuta estas comprobaciones y enséñame la salida real de cada una:
   - `npm run migrate`
   - `npm run seed` dos veces seguidas
   - recuento de filas de cada tabla
   - `PRAGMA foreign_key_check` (debe salir vacío)
   - un INSERT en services con un device_id que no exista, que debe fallar por la clave foránea
   - borrar un device y comprobar que se borran sus services y maintenances (después vuelve a lanzar el seed)
   - `npx knex migrate:rollback --all` y después `npm run migrate` otra vez
   - migraciones y seeds en el entorno test (BD en memoria), con un comando de una línea que no deje ficheros
7. Marca el Paso 3 como [x] en PLAN.md.

RESTRICCIONES
- Solo ficheros nuevos en db/migrations y db/seeds, y la casilla del Paso 3 en PLAN.md.
- No instales dependencias ni cambies package.json ni knexfile.js.
- Nombres en inglés, comentarios en español, pocos y solo los que ayuden a recordar algo importante. Código simple, sin extras.
- Si algo del plan es ambiguo o se contradice, para y pregúntame en vez de suponer.

QUÉ NO HACER
- No hagas commit y no exportes la conversación todavía.
- No toques src/ ni crees servidor, rutas o pruebas (eso es de la Fase 3).
- Puedes borrar y recrear data/homelab.sqlite3 para las pruebas, pero no borres nada más.

AL TERMINAR
Dame un resumen corto con:
- ficheros creados
- tablas con sus columnas y claves foráneas
- la salida real de cada comprobación del punto 6
- lo que hayas supuesto o no hayas podido comprobar

## Antigravity

### Comandos ejecutados

- `npx knex migrate:make create_devices_table && sleep 1 && npx knex migrate:make create_services_table && sleep 1 && npx knex migrate:make create_maintenances_table` (código 0):
```text
Using environment: development
Using environment: development
Using environment: development
Created Migration: /mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/db/migrations/20261203084152_create_devices_table.js
Using environment: development
Using environment: development
Using environment: development
Created Migration: /mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/db/migrations/20261203084154_create_services_table.js
Using environment: development
Using environment: development
Using environment: development
Created Migration: /mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/db/migrations/20261203084156_create_maintenances_table.js
```

- `npx knex seed:make 01_initial_data` (código 0):
```text
Using environment: development
Using environment: development
Using environment: development
Created seed file: /mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/db/seeds/01_initial_data.js
```

- `npm run migrate && npm run seed && npm run seed` (código 0):
```text
> sos@1.0.0 migrate
> knex migrate:latest

Using environment: development
Batch 1 run: 3 migrations

> sos@1.0.0 seed
> knex seed:run

Using environment: development
Ran 1 seed files

> sos@1.0.0 seed
> knex seed:run

Using environment: development
Ran 1 seed files
```

- Comprobación de recuento, `PRAGMA foreign_key_check`, INSERT con `device_id` inexistente y borrado en cascada + `npm run seed` (código 0):
```text
Recuento inicial: { devices: 3, services: 3, maintenances: 4 }
PRAGMA foreign_key_check: []
INSERT FK fallido (esperado): insert into `services` (`device_id`, `name`) values (99999, 'Test-FK') - SQLITE_CONSTRAINT: FOREIGN KEY constraint failed
Recuento tras borrar NAS-Principal: { devices: 2, services: 2, maintenances: 2 }

> sos@1.0.0 seed
> knex seed:run

Using environment: development
Ran 1 seed files
```

- `npx knex migrate:rollback --all && npm run migrate && npm run seed` (código 0):
```text
Using environment: development
Batch 1 rolled back: 3 migrations

> sos@1.0.0 migrate
> knex migrate:latest

Using environment: development
Batch 1 run: 3 migrations

> sos@1.0.0 seed
> knex seed:run

Using environment: development
Ran 1 seed files
```

- `NODE_ENV=test node -e "const db = require('./src/db'); db.migrate.latest().then(() => db.seed.run()).then(async () => { const c = await Promise.all([db('devices').count('* as total').first(), db('services').count('* as total').first(), db('maintenances').count('* as total').first()]); console.log('test counts:', { devices: c[0].total, services: c[1].total, maintenances: c[2].total }); return db.destroy(); });"` (código 0):
```text
test counts: { devices: 3, services: 3, maintenances: 4 }
```

- `git status -s` (código 0):
```text
 M PLAN.md
?? .gitignore
?? db/
?? knexfile.js
?? package-lock.json
?? package.json
?? src/
```

Paso 3 completado y marcado con `[x]` en [PLAN.md](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/PLAN.md#L176).

### Ficheros creados
- [20261203084152_create_devices_table.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/db/migrations/20261203084152_create_devices_table.js)
- [20261203084154_create_services_table.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/db/migrations/20261203084154_create_services_table.js)
- [20261203084156_create_maintenances_table.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/db/migrations/20261203084156_create_maintenances_table.js)
- [01_initial_data.js](file:///mnt/3bca87d4-6221-4298-a944-c5d7d3c6e96c/2SIO/AA1/SOS/db/seeds/01_initial_data.js)

### Tablas, columnas y claves foráneas
- **`devices`**: `id` (PK autoincremental), `name` (text, NOT NULL, UNIQUE), `type` (text, NOT NULL, `CHECK type IN ('server', 'nas', 'router', 'switch', 'other')`), `location` (text), `ip_address` (text), `is_active` (integer, NOT NULL, default `1`, `CHECK is_active IN (0, 1)`), `created_at` (datetime, NOT NULL, default `CURRENT_TIMESTAMP`).
- **`services`**: `id` (PK autoincremental), `device_id` (integer, NOT NULL, FK -> `devices.id` `ON DELETE CASCADE`), `name` (text, NOT NULL), `port` (integer, `CHECK port IS NULL OR (port >= 1 AND port <= 65535)`), `description` (text), `is_running` (integer, NOT NULL, default `1`, `CHECK is_running IN (0, 1)`), `created_at` (datetime, NOT NULL, default `CURRENT_TIMESTAMP`).
- **`maintenances`**: `id` (PK autoincremental), `device_id` (integer, NOT NULL, FK -> `devices.id` `ON DELETE CASCADE`), `type` (text, NOT NULL, `CHECK type IN ('update', 'cleaning', 'backup', 'repair', 'other')`), `description` (text, NOT NULL), `maintenance_date` (text, NOT NULL), `is_done` (integer, NOT NULL, default `0`, `CHECK is_done IN (0, 1)`), `created_at` (datetime, NOT NULL, default `CURRENT_TIMESTAMP`).

### Salida real de las comprobaciones
- **`npm run migrate` y `npm run seed` dos veces seguidas**:
  ```text
  Using environment: development
  Batch 1 run: 3 migrations
  Using environment: development
  Ran 1 seed files
  Using environment: development
  Ran 1 seed files
  ```
- **Recuento inicial, `PRAGMA foreign_key_check`, INSERT con `device_id` inexistente y borrado en cascada** (seguido de `npm run seed`):
  ```text
  Recuento inicial: { devices: 3, services: 3, maintenances: 4 }
  PRAGMA foreign_key_check: []
  INSERT FK fallido (esperado): insert into `services` (`device_id`, `name`) values (99999, 'Test-FK') - SQLITE_CONSTRAINT: FOREIGN KEY constraint failed
  Recuento tras borrar NAS-Principal: { devices: 2, services: 2, maintenances: 2 }
  ```
- **`npx knex migrate:rollback --all` y después `npm run migrate`** (y `npm run seed` para dejar la BD poblada):
  ```text
  Using environment: development
  Batch 1 rolled back: 3 migrations
  Using environment: development
  Batch 1 run: 3 migrations
  Using environment: development
  Ran 1 seed files
  ```
- **Migraciones y seeds en entorno `test` (BD en memoria, una línea)**:
  ```text
  test counts: { devices: 3, services: 3, maintenances: 4 }
  ```

### Suposiciones / puntos no comprobados
- Ninguna suposición fuera del plan: los datos de ejemplo del seed usan 3 dispositivos (`NAS-Principal`, `Proxmox-01`, `Router-MikroTik`), 3 servicios y 4 mantenimientos dentro de los rangos indicados en la sección 5.
- Las restricciones `CHECK` se definieron en las migraciones según la sección 5, aunque no se ejecutaron `INSERT` inválidos específicos para cada `CHECK` (solo se probó el fallo de clave foránea pedido en el punto 6).

Quedo a la espera de tus instrucciones.

## Usuario

OBJETIVO
Comprobar que las restricciones CHECK de las migraciones rechazan datos inválidos.

REQUISITOS
En development, con un comando de una línea cada vez (sin crear ficheros), intenta estos INSERT y enséñame la salida real de cada uno. Todos deben fallar con un error de CHECK:
- devices con type = 'laptop'
- devices con is_active = 2
- services con port = 0
- services con port = 70000
- maintenances con type = 'other2'
- maintenances con is_done = 5
Después comprueba que un services sin port (null) sí se puede insertar y bórralo. Al terminar, deja los datos como estaban (recuento 3 / 3 / 4, o vuelve a lanzar `npm run seed`).

QUÉ NO HACER
No modifiques ningún fichero ni hagas commit.

AL TERMINAR
Resumen corto con la salida real de cada intento.

## Antigravity

### Comandos ejecutados

- `node -e "const db = require('./src/db'); db('devices').insert({ name: 'Test-Type', type: 'laptop' }).catch(e => console.log(e.message)).finally(() => db.destroy());"` (código 0):
```text
insert into `devices` (`name`, `type`) values ('Test-Type', 'laptop') - SQLITE_CONSTRAINT: CHECK constraint failed: type IN ('server', 'nas', 'router', 'switch', 'other')
```

- `node -e "const db = require('./src/db'); db('devices').insert({ name: 'Test-Active', type: 'server', is_active: 2 }).catch(e => console.log(e.message)).finally(() => db.destroy());"` (código 0):
```text
insert into `devices` (`is_active`, `name`, `type`) values (2, 'Test-Active', 'server') - SQLITE_CONSTRAINT: CHECK constraint failed: is_active IN (0, 1)
```

- `node -e "const db = require('./src/db'); db('devices').first().then(d => db('services').insert({ device_id: d.id, name: 'Test-Port0', port: 0 })).catch(e => console.log(e.message)).finally(() => db.destroy());"` (código 0):
```text
insert into `services` (`device_id`, `name`, `port`) values (1, 'Test-Port0', 0) - SQLITE_CONSTRAINT: CHECK constraint failed: port IS NULL OR (port >= 1 AND port <= 65535)
```

- `node -e "const db = require('./src/db'); db('devices').first().then(d => db('services').insert({ device_id: d.id, name: 'Test-Port70000', port: 70000 })).catch(e => console.log(e.message)).finally(() => db.destroy());"` (código 0):
```text
insert into `services` (`device_id`, `name`, `port`) values (1, 'Test-Port70000', 70000) - SQLITE_CONSTRAINT: CHECK constraint failed: port IS NULL OR (port >= 1 AND port <= 65535)
```

- `node -e "const db = require('./src/db'); db('devices').first().then(d => db('maintenances').insert({ device_id: d.id, type: 'other2', description: 'Test', maintenance_date: '2026-12-03' })).catch(e => console.log(e.message)).finally(() => db.destroy());"` (código 0):
```text
insert into `maintenances` (`description`, `device_id`, `maintenance_date`, `type`) values ('Test', 1, '2026-12-03', 'other2') - SQLITE_CONSTRAINT: CHECK constraint failed: type IN ('update', 'cleaning', 'backup', 'repair', 'other')
```

- `node -e "const db = require('./src/db'); db('devices').first().then(d => db('maintenances').insert({ device_id: d.id, type: 'other', description: 'Test', maintenance_date: '2026-12-03', is_done: 5 })).catch(e => console.log(e.message)).finally(() => db.destroy());"` (código 0):
```text
insert into `maintenances` (`description`, `device_id`, `is_done`, `maintenance_date`, `type`) values ('Test', 1, 5, '2026-12-03', 'other') - SQLITE_CONSTRAINT: CHECK constraint failed: is_done IN (0, 1)
```

- `node -e "const db = require('./src/db'); (async () => { const d = await db('devices').first(); const [id] = await db('services').insert({ device_id: d.id, name: 'Test-NullPort', port: null }); console.log('Insertado con port null, id:', id); await db('services').where({ id }).del(); console.log('Borrado id:', id); const c = await Promise.all([db('devices').count('* as total').first(), db('services').count('* as total').first(), db('maintenances').count('* as total').first()]); console.log('Recuento final:', { devices: c[0].total, services: c[1].total, maintenances: c[2].total }); await db.destroy(); })();"` (código 0):
```text
Insertado con port null, id: 4
Borrado id: 4
Recuento final: { devices: 3, services: 3, maintenances: 4 }
```

Comprobación de restricciones `CHECK` completada sin modificar ficheros.

### Salida real de cada intento

1. **`devices` con `type = 'laptop'`**:
   ```text
   insert into `devices` (`name`, `type`) values ('Test-Type', 'laptop') - SQLITE_CONSTRAINT: CHECK constraint failed: type IN ('server', 'nas', 'router', 'switch', 'other')
   ```
2. **`devices` con `is_active = 2`**:
   ```text
   insert into `devices` (`is_active`, `name`, `type`) values (2, 'Test-Active', 'server') - SQLITE_CONSTRAINT: CHECK constraint failed: is_active IN (0, 1)
   ```
3. **`services` con `port = 0`**:
   ```text
   insert into `services` (`device_id`, `name`, `port`) values (1, 'Test-Port0', 0) - SQLITE_CONSTRAINT: CHECK constraint failed: port IS NULL OR (port >= 1 AND port <= 65535)
   ```
4. **`services` con `port = 70000`**:
   ```text
   insert into `services` (`device_id`, `name`, `port`) values (1, 'Test-Port70000', 70000) - SQLITE_CONSTRAINT: CHECK constraint failed: port IS NULL OR (port >= 1 AND port <= 65535)
   ```
5. **`maintenances` con `type = 'other2'`**:
   ```text
   insert into `maintenances` (`description`, `device_id`, `maintenance_date`, `type`) values ('Test', 1, '2026-12-03', 'other2') - SQLITE_CONSTRAINT: CHECK constraint failed: type IN ('update', 'cleaning', 'backup', 'repair', 'other')
   ```
6. **`maintenances` con `is_done = 5`**:
   ```text
   insert into `maintenances` (`description`, `device_id`, `is_done`, `maintenance_date`, `type`) values ('Test', 1, 5, '2026-12-03', 'other') - SQLITE_CONSTRAINT: CHECK constraint failed: is_done IN (0, 1)
   ```
7. **`services` con `port = null`, borrado y recuento final**:
   ```text
   Insertado con port null, id: 4
   Borrado id: 4
   Recuento final: { devices: 3, services: 3, maintenances: 4 }
   ```

## Usuario

OBJETIVO
Exportar esta conversación completa a un fichero markdown como evidencia de la Fase 1.

REQUISITOS
1. Crea docs/conversaciones/02-fase1-proyecto-bd.md con la conversación completa desde el primer mensaje: cada mensaje mío y cada respuesta tuya, en orden y tal cual, incluidos los comandos ejecutados y sus salidas reales.
2. Formato: un título y, por cada turno, un apartado "## Usuario" o "## Antigravity".
3. No resumas, no recortes, no corrijas y no añadas contenido nuevo.
4. Si no tienes acceso a algún tramo de la conversación, dímelo en vez de rellenarlo.
5. Al terminar, comprueba que el fichero tiene todos los turnos y dime cuántos hay.

RESTRICCIONES
Solo crea ese fichero. No toques nada más y no hagas commit.
