const db = require('../db');

function createError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function toApiMaintenance(row) {
  return {
    ...row,
    is_done: Boolean(row.is_done),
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

async function listMaintenances(deviceId) {
  const query = db('maintenances').select('*').orderBy('id', 'asc');
  if (deviceId !== undefined && deviceId !== null && deviceId !== '') {
    query.where({ device_id: deviceId });
  }
  const rows = await query;
  return rows.map(toApiMaintenance);
}

async function getMaintenanceById(id) {
  const row = await db('maintenances').where({ id }).first();
  if (!row) {
    throw createError(404, 'Mantenimiento no encontrado');
  }
  return toApiMaintenance(row);
}

async function createMaintenance(data) {
  await ensureDeviceExists(data.device_id);

  const [id] = await db('maintenances').insert({
    device_id: data.device_id,
    type: data.type,
    description: data.description,
    maintenance_date: data.maintenance_date,
    is_done: toDbBoolean(data.is_done, false),
  });

  return getMaintenanceById(id);
}

async function updateMaintenance(id, data) {
  await getMaintenanceById(id);
  await ensureDeviceExists(data.device_id);

  await db('maintenances')
    .where({ id })
    .update({
      device_id: data.device_id,
      type: data.type,
      description: data.description,
      maintenance_date: data.maintenance_date,
      is_done: toDbBoolean(data.is_done, false),
    });

  return getMaintenanceById(id);
}

async function deleteMaintenance(id) {
  const deleted = await db('maintenances').where({ id }).del();
  if (deleted === 0) {
    throw createError(404, 'Mantenimiento no encontrado');
  }
}

module.exports = {
  listMaintenances,
  getMaintenanceById,
  createMaintenance,
  updateMaintenance,
  deleteMaintenance,
};
