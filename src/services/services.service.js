const db = require('../db');

function createError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function toApiService(row) {
  return {
    ...row,
    is_running: Boolean(row.is_running),
  };
}

function toDbBoolean(value, defaultValue) {
  if (value === undefined) {
    return defaultValue ? 1 : 0;
  }
  return value ? 1 : 0;
}

async function ensureDeviceExists(deviceId) {
  const device = await db('devices').where({ id: deviceId }).first();
  if (!device) {
    throw createError(400, 'El dispositivo indicado no existe');
  }
}

async function listServices(deviceId) {
  const query = db('services').select('*').orderBy('id', 'asc');
  if (deviceId !== undefined && deviceId !== null && deviceId !== '') {
    query.where({ device_id: deviceId });
  }
  const rows = await query;
  return rows.map(toApiService);
}

async function getServiceById(id) {
  const row = await db('services').where({ id }).first();
  if (!row) {
    throw createError(404, 'Servicio no encontrado');
  }
  return toApiService(row);
}

async function createService(data) {
  await ensureDeviceExists(data.device_id);

  const [id] = await db('services').insert({
    device_id: data.device_id,
    name: data.name,
    port: data.port ?? null,
    description: data.description ?? null,
    is_running: toDbBoolean(data.is_running, true),
  });

  return getServiceById(id);
}

async function updateService(id, data) {
  await getServiceById(id);
  await ensureDeviceExists(data.device_id);

  await db('services')
    .where({ id })
    .update({
      device_id: data.device_id,
      name: data.name,
      port: data.port ?? null,
      description: data.description ?? null,
      is_running: toDbBoolean(data.is_running, true),
    });

  return getServiceById(id);
}

async function deleteService(id) {
  const deleted = await db('services').where({ id }).del();
  if (deleted === 0) {
    throw createError(404, 'Servicio no encontrado');
  }
}

module.exports = {
  listServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
};
