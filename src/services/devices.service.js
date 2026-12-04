const db = require('../db');

function createError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function toApiDevice(row) {
  return {
    ...row,
    is_active: Boolean(row.is_active),
  };
}

function toDbBoolean(value, defaultValue) {
  if (value === undefined) {
    return defaultValue ? 1 : 0;
  }
  return value ? 1 : 0;
}

async function listDevices() {
  const rows = await db('devices').select('*').orderBy('id', 'asc');
  return rows.map(toApiDevice);
}

async function getDeviceById(id) {
  const row = await db('devices').where({ id }).first();
  if (!row) {
    throw createError(404, 'Dispositivo no encontrado');
  }
  return toApiDevice(row);
}

async function createDevice(data) {
  const existing = await db('devices').where({ name: data.name }).first();
  if (existing) {
    throw createError(409, 'Ya existe un dispositivo con ese nombre');
  }

  const [id] = await db('devices').insert({
    name: data.name,
    type: data.type,
    location: data.location ?? null,
    ip_address: data.ip_address ?? null,
    is_active: toDbBoolean(data.is_active, true),
  });

  return getDeviceById(id);
}

async function updateDevice(id, data) {
  await getDeviceById(id);

  // En PUT, el nombre repetido solo da conflicto si pertenece a otro dispositivo
  const duplicate = await db('devices')
    .where({ name: data.name })
    .whereNot({ id })
    .first();
  if (duplicate) {
    throw createError(409, 'Ya existe un dispositivo con ese nombre');
  }

  await db('devices')
    .where({ id })
    .update({
      name: data.name,
      type: data.type,
      location: data.location ?? null,
      ip_address: data.ip_address ?? null,
      is_active: toDbBoolean(data.is_active, true),
    });

  return getDeviceById(id);
}

async function deleteDevice(id) {
  const deleted = await db('devices').where({ id }).del();
  if (deleted === 0) {
    throw createError(404, 'Dispositivo no encontrado');
  }
}

module.exports = {
  listDevices,
  getDeviceById,
  createDevice,
  updateDevice,
  deleteDevice,
};
