const maintenancesService = require('../services/maintenances.service');
const {
  parseId,
  parseOptionalIntQuery,
  ensureJsonObject,
  requireNonEmptyString,
  requirePositiveInt,
  validateOptionalBoolean,
  validateEnum,
  validateValidDate,
} = require('./validation');

const ALLOWED_MAINTENANCE_TYPES = ['update', 'cleaning', 'backup', 'repair', 'other'];

function validateMaintenanceBody(body) {
  ensureJsonObject(body);
  requirePositiveInt(body.device_id, 'device_id');
  requireNonEmptyString(body.type, 'type');
  validateEnum(body.type, ALLOWED_MAINTENANCE_TYPES, 'type');
  requireNonEmptyString(body.description, 'description');
  validateValidDate(body.maintenance_date, 'maintenance_date');
  validateOptionalBoolean(body.is_done, 'is_done');
}

async function list(req, res, next) {
  try {
    const deviceId = parseOptionalIntQuery(req.query.device_id, 'device_id');
    const maintenances = await maintenancesService.listMaintenances(deviceId);
    res.status(200).json(maintenances);
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const id = parseId(req.params.id);
    const maintenance = await maintenancesService.getMaintenanceById(id);
    res.status(200).json(maintenance);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    validateMaintenanceBody(req.body);
    const created = await maintenancesService.createMaintenance(req.body);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const id = parseId(req.params.id);
    validateMaintenanceBody(req.body);
    const updated = await maintenancesService.updateMaintenance(id, req.body);
    res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const id = parseId(req.params.id);
    await maintenancesService.deleteMaintenance(id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  list,
  getById,
  create,
  update,
  remove,
};
