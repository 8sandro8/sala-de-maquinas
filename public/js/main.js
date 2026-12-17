const DEVICE_TYPE_LABELS = {
  server: 'Servidor',
  nas: 'NAS',
  router: 'Router',
  switch: 'Switch',
  other: 'Otro'
};

const MAINTENANCE_TYPE_LABELS = {
  update: 'Actualización',
  cleaning: 'Limpieza',
  backup: 'Copia de seguridad',
  repair: 'Reparación',
  other: 'Otro'
};

const state = {
  devices: [],
  editingId: {
    devices: null,
    services: null,
    maintenances: null
  }
};

function showMessage(container, text, type = 'success') {
  container.textContent = text;
  container.className = `message message-${type}`;
}

function clearMessage(container) {
  container.textContent = '';
  container.className = 'message hidden';
}

function getDeviceName(deviceId) {
  const device = state.devices.find((item) => item.id === deviceId);
  return device ? device.name : 'Desconocido';
}

function isValidPort(value) {
  if (value === '') {
    return true;
  }
  if (!/^\d+$/.test(value)) {
    return false;
  }
  const port = Number(value);
  return port >= 1 && port <= 65535;
}

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function optionalText(value) {
  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
}

function populateDeviceSelects() {
  const selectIds = ['services-device-id', 'maintenances-device-id'];

  for (const selectId of selectIds) {
    const select = document.getElementById(selectId);
    const previousValue = select.value;

    select.replaceChildren();

    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = '-- Selecciona un dispositivo --';
    select.appendChild(defaultOption);

    for (const device of state.devices) {
      const option = document.createElement('option');
      option.value = String(device.id);
      option.textContent = device.name;
      select.appendChild(option);
    }

    // Mantener la selección anterior si el dispositivo sigue existiendo
    if (previousValue && state.devices.some((d) => String(d.id) === previousValue)) {
      select.value = previousValue;
    }
  }
}

const resources = {
  devices: {
    key: 'devices',
    api: api.devices,
    createTitle: 'Nuevo dispositivo',
    editTitle: 'Editar dispositivo',
    messages: {
      created: 'Dispositivo creado correctamente',
      updated: 'Dispositivo actualizado correctamente',
      deleted: 'Dispositivo eliminado correctamente'
    },
    deleteConfirm(row) {
      return `¿Seguro que quieres borrar el dispositivo "${row.name}"? También se borrarán sus servicios y mantenimientos.`;
    },
    fields: [
      { name: 'name', id: 'devices-name', type: 'text', defaultValue: '' },
      { name: 'type', id: 'devices-type', type: 'select', defaultValue: '' },
      { name: 'location', id: 'devices-location', type: 'text', defaultValue: '' },
      { name: 'ip_address', id: 'devices-ip-address', type: 'text', defaultValue: '' },
      { name: 'is_active', id: 'devices-is-active', type: 'checkbox', defaultValue: true }
    ],
    columns: [
      { key: 'name' },
      { key: 'type', format: (row) => DEVICE_TYPE_LABELS[row.type] || row.type },
      { key: 'location', format: (row) => row.location || '-' },
      { key: 'ip_address', format: (row) => row.ip_address || '-' },
      { key: 'is_active', format: (row) => (row.is_active ? 'Sí' : 'No') }
    ],
    validateAndBuild(values) {
      const name = values.name.trim();
      if (!name) {
        return { error: 'El nombre del dispositivo es obligatorio' };
      }
      if (!Object.prototype.hasOwnProperty.call(DEVICE_TYPE_LABELS, values.type)) {
        return { error: 'Selecciona un tipo de dispositivo válido' };
      }

      return {
        payload: {
          name,
          type: values.type,
          location: optionalText(values.location),
          ip_address: optionalText(values.ip_address),
          is_active: Boolean(values.is_active)
        }
      };
    }
  },

  services: {
    key: 'services',
    api: api.services,
    createTitle: 'Nuevo servicio',
    editTitle: 'Editar servicio',
    messages: {
      created: 'Servicio creado correctamente',
      updated: 'Servicio actualizado correctamente',
      deleted: 'Servicio eliminado correctamente'
    },
    deleteConfirm(row) {
      return `¿Seguro que quieres borrar el servicio "${row.name}"?`;
    },
    fields: [
      { name: 'device_id', id: 'services-device-id', type: 'select', defaultValue: '' },
      { name: 'name', id: 'services-name', type: 'text', defaultValue: '' },
      { name: 'port', id: 'services-port', type: 'number', defaultValue: '' },
      { name: 'description', id: 'services-description', type: 'text', defaultValue: '' },
      { name: 'is_running', id: 'services-is-running', type: 'checkbox', defaultValue: true }
    ],
    columns: [
      { key: 'device_id', format: (row) => getDeviceName(row.device_id) },
      { key: 'name' },
      { key: 'port', format: (row) => (row.port !== null && row.port !== undefined ? String(row.port) : '-') },
      { key: 'description', format: (row) => row.description || '-' },
      { key: 'is_running', format: (row) => (row.is_running ? 'Sí' : 'No') }
    ],
    validateAndBuild(values) {
      const deviceId = Number(values.device_id);
      if (!values.device_id || !Number.isInteger(deviceId) || deviceId <= 0) {
        return { error: 'Selecciona un dispositivo válido' };
      }

      const name = values.name.trim();
      if (!name) {
        return { error: 'El nombre del servicio es obligatorio' };
      }

      const portText = values.port.trim();
      if (!isValidPort(portText)) {
        return { error: 'El puerto debe ser un número entero entre 1 y 65535' };
      }

      return {
        payload: {
          device_id: deviceId,
          name,
          port: portText === '' ? null : Number(portText),
          description: optionalText(values.description),
          is_running: Boolean(values.is_running)
        }
      };
    }
  },

  maintenances: {
    key: 'maintenances',
    api: api.maintenances,
    createTitle: 'Nuevo mantenimiento',
    editTitle: 'Editar mantenimiento',
    messages: {
      created: 'Mantenimiento creado correctamente',
      updated: 'Mantenimiento actualizado correctamente',
      deleted: 'Mantenimiento eliminado correctamente'
    },
    deleteConfirm() {
      return '¿Seguro que quieres borrar este mantenimiento?';
    },
    fields: [
      { name: 'device_id', id: 'maintenances-device-id', type: 'select', defaultValue: '' },
      { name: 'type', id: 'maintenances-type', type: 'select', defaultValue: '' },
      { name: 'description', id: 'maintenances-description', type: 'text', defaultValue: '' },
      { name: 'maintenance_date', id: 'maintenances-date', type: 'date', defaultValue: '' },
      { name: 'is_done', id: 'maintenances-is-done', type: 'checkbox', defaultValue: false }
    ],
    columns: [
      { key: 'device_id', format: (row) => getDeviceName(row.device_id) },
      { key: 'type', format: (row) => MAINTENANCE_TYPE_LABELS[row.type] || row.type },
      { key: 'description' },
      { key: 'maintenance_date' },
      { key: 'is_done', format: (row) => (row.is_done ? 'Sí' : 'No') }
    ],
    validateAndBuild(values) {
      const deviceId = Number(values.device_id);
      if (!values.device_id || !Number.isInteger(deviceId) || deviceId <= 0) {
        return { error: 'Selecciona un dispositivo válido' };
      }

      if (!Object.prototype.hasOwnProperty.call(MAINTENANCE_TYPE_LABELS, values.type)) {
        return { error: 'Selecciona un tipo de mantenimiento válido' };
      }

      const description = values.description.trim();
      if (!description) {
        return { error: 'La descripción es obligatoria' };
      }

      const dateText = values.maintenance_date.trim();
      if (!isValidDate(dateText)) {
        return { error: 'Introduce una fecha válida en formato YYYY-MM-DD' };
      }

      return {
        payload: {
          device_id: deviceId,
          type: values.type,
          description,
          maintenance_date: dateText,
          is_done: Boolean(values.is_done)
        }
      };
    }
  }
};

function getResourceElements(key) {
  return {
    form: document.getElementById(`${key}-form`),
    formTitle: document.getElementById(`${key}-form-title`),
    formError: document.getElementById(`${key}-form-error`),
    cancelBtn: document.getElementById(`${key}-cancel`),
    tbody: document.getElementById(`${key}-tbody`)
  };
}

function readFormValues(resource) {
  const values = {};
  for (const field of resource.fields) {
    const input = document.getElementById(field.id);
    values[field.name] = field.type === 'checkbox' ? input.checked : input.value;
  }
  return values;
}

function resetForm(resource) {
  const { formTitle, formError, cancelBtn } = resource.elements;
  state.editingId[resource.key] = null;

  for (const field of resource.fields) {
    const input = document.getElementById(field.id);
    if (field.type === 'checkbox') {
      input.checked = Boolean(field.defaultValue);
    } else {
      input.value = field.defaultValue;
    }
  }

  formTitle.textContent = resource.createTitle;
  cancelBtn.classList.add('hidden');
  clearMessage(formError);
}

function startEdit(resource, row) {
  const { form, formTitle, formError, cancelBtn } = resource.elements;
  state.editingId[resource.key] = row.id;

  for (const field of resource.fields) {
    const input = document.getElementById(field.id);
    if (field.type === 'checkbox') {
      input.checked = Boolean(row[field.name]);
    } else {
      const value = row[field.name];
      input.value = value !== null && value !== undefined ? String(value) : '';
    }
  }

  formTitle.textContent = resource.editTitle;
  cancelBtn.classList.remove('hidden');
  clearMessage(formError);
  form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function renderTable(resource, rows) {
  const { tbody } = resource.elements;
  tbody.replaceChildren();

  if (rows.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = resource.columns.length + 1;
    td.className = 'empty-row';
    td.textContent = 'No hay registros';
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  for (const row of rows) {
    const tr = document.createElement('tr');

    for (const col of resource.columns) {
      const td = document.createElement('td');
      const value = col.format ? col.format(row) : row[col.key];
      td.textContent = value ?? '';
      tr.appendChild(td);
    }

    const actionsTd = document.createElement('td');
    actionsTd.className = 'actions-cell';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn btn-edit';
    editBtn.textContent = 'Editar';
    editBtn.addEventListener('click', () => startEdit(resource, row));

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn btn-delete';
    deleteBtn.textContent = 'Borrar';
    deleteBtn.addEventListener('click', () => handleDelete(resource, row));

    actionsTd.append(editBtn, deleteBtn);
    tr.appendChild(actionsTd);
    tbody.appendChild(tr);
  }
}

async function loadResource(resourceKey) {
  const resource = resources[resourceKey];
  const rows = await resource.api.list();

  if (resourceKey === 'devices') {
    state.devices = rows;
    populateDeviceSelects();
  }

  renderTable(resource, rows);
}

async function handleSubmit(resource, event) {
  event.preventDefault();
  const globalMessage = document.getElementById('global-message');
  const { formError } = resource.elements;

  clearMessage(formError);
  clearMessage(globalMessage);

  const values = readFormValues(resource);
  const { error, payload } = resource.validateAndBuild(values);

  if (error) {
    showMessage(formError, error, 'error');
    return;
  }

  const editingId = state.editingId[resource.key];

  try {
    if (editingId !== null) {
      await resource.api.update(editingId, payload);
      showMessage(globalMessage, resource.messages.updated, 'success');
    } else {
      await resource.api.create(payload);
      showMessage(globalMessage, resource.messages.created, 'success');
    }

    resetForm(resource);
    await loadResource(resource.key);

    // Si se edita un dispositivo, su nombre puede haber cambiado en las otras tablas
    if (resource.key === 'devices' && editingId !== null) {
      await Promise.all([loadResource('services'), loadResource('maintenances')]);
    }
  } catch (err) {
    showMessage(globalMessage, err.message, 'error');
  }
}

async function handleDelete(resource, row) {
  if (!window.confirm(resource.deleteConfirm(row))) {
    return;
  }

  const globalMessage = document.getElementById('global-message');
  clearMessage(globalMessage);

  try {
    await resource.api.remove(row.id);

    if (state.editingId[resource.key] === row.id) {
      resetForm(resource);
    }

    showMessage(globalMessage, resource.messages.deleted, 'success');
    await loadResource(resource.key);

    // Al borrar un dispositivo, se borran en cascada sus servicios y mantenimientos
    if (resource.key === 'devices') {
      await Promise.all([loadResource('services'), loadResource('maintenances')]);
    }
  } catch (err) {
    showMessage(globalMessage, err.message, 'error');
  }
}

async function init() {
  const globalMessage = document.getElementById('global-message');

  for (const key of Object.keys(resources)) {
    const resource = resources[key];
    resource.elements = getResourceElements(key);

    resource.elements.form.addEventListener('submit', (event) => handleSubmit(resource, event));
    resource.elements.cancelBtn.addEventListener('click', () => resetForm(resource));
  }

  try {
    // Cargar primero dispositivos para tener sus nombres disponibles en los select y tablas
    await loadResource('devices');
    await Promise.all([loadResource('services'), loadResource('maintenances')]);
  } catch (err) {
    showMessage(globalMessage, err.message, 'error');
  }
}

document.addEventListener('DOMContentLoaded', init);
