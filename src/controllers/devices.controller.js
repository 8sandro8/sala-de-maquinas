const devicesService = require('../services/devices.service');
const {
  parseId,
  ensureJsonObject,
  requireNonEmptyString,
  validateOptionalString,
  validateOptionalBoolean,
  validateEnum,
} = require('./validation');

const ALLOWED_DEVICE_TYPES = ['server', 'nas', 'router', 'switch', 'other'];

function validateDeviceBody(body) {
  ensureJsonObject(body);
  requireNonEmptyString(body.name, 'name');
  requireNonEmptyString(body.type, 'type');
  validateEnum(body.type, ALLOWED_DEVICE_TYPES, 'type');
  validateOptionalString(body.location, 'location');
  validateOptionalString(body.ip_address, 'ip_address');
  validateOptionalBoolean(body.is_active, 'is_active');
}

async function list(req, res, next) {
  try {
    const devices = await devicesService.listDevices();
    res.status(200).json(devices);
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const id = parseId(req.params.id);
    const device = await devicesService.getDeviceById(id);
    res.status(200).json(device);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    validateDeviceBody(req.body);
    const created = await devicesService.createDevice(req.body);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const id = parseId(req.params.id);
    validateDeviceBody(req.body);
    const updated = await devicesService.updateDevice(id, req.body);
    res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const id = parseId(req.params.id);
    await devicesService.deleteDevice(id);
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
