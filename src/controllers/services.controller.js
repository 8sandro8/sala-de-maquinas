const servicesService = require('../services/services.service');
const {
  createBadRequestError,
  parseId,
  parseOptionalIntQuery,
  ensureJsonObject,
  requireNonEmptyString,
  validateOptionalString,
  requirePositiveInt,
  validateOptionalBoolean,
} = require('./validation');

function validateOptionalPort(port) {
  if (port === undefined || port === null) {
    return;
  }
  if (typeof port !== 'number' || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw createBadRequestError('El campo port debe ser un número entero entre 1 y 65535');
  }
}

function validateServiceBody(body) {
  ensureJsonObject(body);
  requirePositiveInt(body.device_id, 'device_id');
  requireNonEmptyString(body.name, 'name');
  validateOptionalPort(body.port);
  validateOptionalString(body.description, 'description');
  validateOptionalBoolean(body.is_running, 'is_running');
}

async function list(req, res, next) {
  try {
    const deviceId = parseOptionalIntQuery(req.query.device_id, 'device_id');
    const services = await servicesService.listServices(deviceId);
    res.status(200).json(services);
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const id = parseId(req.params.id);
    const service = await servicesService.getServiceById(id);
    res.status(200).json(service);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    validateServiceBody(req.body);
    const created = await servicesService.createService(req.body);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const id = parseId(req.params.id);
    validateServiceBody(req.body);
    const updated = await servicesService.updateService(id, req.body);
    res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const id = parseId(req.params.id);
    await servicesService.deleteService(id);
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
