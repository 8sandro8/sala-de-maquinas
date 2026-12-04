---
name: crud-interface
description: Convenciones y pasos para crear o modificar la interfaz web de gestión (public/index.html, public/css/styles.css, public/js/api.js y public/js/main.js) de Sala de Máquinas con tablas, formularios, borrado y mensajes. Úsala siempre que haya que implementar o cambiar la interfaz CRUD en HTML, CSS y JavaScript plano.
---

# Interfaz web CRUD

## Qué hace

Define las reglas y el orden de trabajo para construir o modificar la interfaz web de **Sala de Máquinas** (`devices`, `services` y `maintenances`) en una sola página con HTML, CSS y JavaScript plano (sin frameworks) consumiendo la API REST con `fetch`, siguiendo `PLAN.md`.

## Instrucciones

1. **Leer `PLAN.md` (secciones 4 y 5)**
   - Revisa "Contrato de la API", "Requisitos del frontend" y el modelo de datos de `devices`, `services` y `maintenances`.
   - `PLAN.md` es la fuente de verdad: si esta skill y `PLAN.md` se contradicen, manda siempre `PLAN.md`.

2. **Reparto de ficheros**
   - `public/js/api.js`: agrupa todas las llamadas HTTP con `fetch` y `async/await` hacia `/api/devices`, `/api/services` y `/api/maintenances`.
     - Si `res.status === 204`, devuelve `null`.
     - Si `!res.ok`, lee el JSON `{ "error": "..." }` de la respuesta (o usa un mensaje genérico en español si no es JSON) y lanza un `Error` con ese mensaje.
   - `public/js/main.js`: configuración de los tres recursos, eventos, validaciones, pintado de tablas, formularios y mensajes.
   - `public/index.html`: una sola página con los tres bloques (dispositivos, servicios y mantenimientos), zona de mensajes y carga de `api.js` y `main.js`.
   - `public/css/styles.css`: estilos sencillos y claros para tablas, formularios, botones y mensajes.

3. **Tablas**
   - Crea una función reutilizable (por ejemplo `renderTable`) que pinte cualquier tabla a partir de una lista de columnas y un array de registros.
   - Añade en cada fila los botones **Editar** y **Borrar**.
   - En `services` y `maintenances`, muestra el **nombre del dispositivo** (buscando `device.name` a partir de `device_id`), nunca el `device_id` numérico.

4. **Formularios**
   - Usa un único formulario por bloque que sirva tanto para crear como para editar.
   - En modo edición, guarda el `id` del registro que se está editando, rellena el formulario con sus datos y muestra un botón **Cancelar** para limpiar el formulario y volver al modo creación.
   - En `services` y `maintenances`, el dispositivo se elige en una lista desplegable (`<select>`) cargada desde la API (`/api/devices`).
   - **Preparación de los datos antes de enviar**: `device_id` se convierte a número entero; `port` se convierte a número entero, o `null` si está vacío; los campos de texto opcionales vacíos (`location`, `ip_address` en `devices`; `description` en `services`) se envían como `null`; los campos booleanos (`is_active`, `is_running`, `is_done`) se muestran como casilla (`checkbox`) y se envían como `true` o `false`, nunca como texto.

5. **Validación en el navegador antes de enviar**
   - Valida los datos antes de llamar a `api.js`:
     - Campos obligatorios informados (no vacíos): `name` y `type` en `devices`; `device_id` y `name` en `services`; `device_id`, `type`, `description` y `maintenance_date` en `maintenances`.
     - Valores permitidos de `type`: `server`, `nas`, `router`, `switch`, `other` en `devices`; `update`, `cleaning`, `backup`, `repair`, `other` en `maintenances`.
     - `port` en `services`: opcional; si se informa, entero entre `1` y `65535`.
     - `maintenance_date` en `maintenances`: fecha válida en formato `YYYY-MM-DD`.
   - Muestra los fallos de validación junto al formulario correspondiente, sin enviar la petición.
   - Aun así, si el servidor responde con error (`400`, `404`, `409` o `500`), muestra igualmente el mensaje devuelto por la API.

6. **Confirmación antes de borrar**
   - Antes de llamar a `DELETE /api/{resource}/:id`, pide confirmación al usuario (por ejemplo con `confirm(...)` en español). Si cancela, no envíes la petición.
   - Al borrar un dispositivo (`devices`), avisa en la confirmación de que también se borrarán sus servicios y mantenimientos.

7. **Mensajes de éxito y de error**
   - Muestra mensajes visibles de éxito y de error en la página tras cada operación (crear, editar, borrar o cargar), usando el mensaje de la API en los errores HTTP.
   - Si falla la conexión (error de red en `fetch`), muestra un mensaje claro en español (por ejemplo, `"No se pudo conectar con el servidor"`).
   - **Recarga de datos**: tras crear, editar o borrar, recarga la tabla del bloque. Tras crear, editar o borrar un dispositivo (`devices`), recarga también la lista desplegable de dispositivos; y tras borrar un dispositivo, recarga también las tablas de servicios (`services`) y mantenimientos (`maintenances`).

8. **Seguridad**
   - Nunca pintes datos que vengan de la API o del usuario usando `innerHTML` (ni en tablas, ni en `<select>`, ni en mensajes).
   - Usa siempre `textContent` o crea los nodos con el DOM (`document.createElement` y `appendChild`).

9. **Reutilización**
   - Usa funciones genéricas para pintar tablas, manejar formularios, validar y ejecutar el CRUD, evitando repetir el mismo código en los tres bloques.
   - Describe cada recurso con un objeto de configuración (nombre del recurso, columnas de la tabla y definición de campos del formulario).

10. **Comprobar**
    - Todos los textos visibles de la interfaz están en español.
    - Los nombres del código (variables, funciones, rutas y campos de la API) están en inglés.
    - Todas las llamadas `fetch` coinciden con las rutas, métodos HTTP y formatos del contrato de `PLAN.md`.

## Ejemplo

```js
// Pintar una tabla de forma segura y reutilizable
function renderTable(tbody, columns, rows, onEdit, onDelete) {
  tbody.replaceChildren();

  for (const row of rows) {
    const tr = document.createElement('tr');

    for (const col of columns) {
      const td = document.createElement('td');
      const value = col.format ? col.format(row) : row[col.key];
      td.textContent = value ?? '';
      tr.appendChild(td);
    }

    const actionsTd = document.createElement('td');
    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.textContent = 'Editar';
    editBtn.addEventListener('click', () => onEdit(row));

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.textContent = 'Borrar';
    deleteBtn.addEventListener('click', () => onDelete(row));

    actionsTd.append(editBtn, deleteBtn);
    tr.appendChild(actionsTd);
    tbody.appendChild(tr);
  }
}

// Mostrar un mensaje de éxito o error sin innerHTML
function showMessage(container, text, type = 'success') {
  container.textContent = text;
  container.className = `message message-${type}`;
}
```
