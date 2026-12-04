function createBadRequestError(message) {
  const err = new Error(message);
  err.status = 400;
  return err;
}

function parseId(rawId) {
  if (typeof rawId !== 'string' || !/^\d+$/.test(rawId)) {
    throw createBadRequestError('El id debe ser un número entero positivo');
  }
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw createBadRequestError('El id debe ser un número entero positivo');
  }
  return id;
}

function parseOptionalIntQuery(rawValue, fieldName) {
  if (rawValue === undefined) {
    return undefined;
  }
  if (typeof rawValue !== 'string' || !/^-?\d+$/.test(rawValue)) {
    throw createBadRequestError(`El parámetro ${fieldName} debe ser un número entero`);
  }
  const parsed = Number(rawValue);
  if (!Number.isInteger(parsed)) {
    throw createBadRequestError(`El parámetro ${fieldName} debe ser un número entero`);
  }
  return parsed;
}

function ensureJsonObject(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw createBadRequestError('El cuerpo de la petición debe ser un objeto JSON');
  }
}

function requireNonEmptyString(value, fieldName) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw createBadRequestError(`El campo ${fieldName} es obligatorio y debe ser texto`);
  }
}

function validateOptionalString(value, fieldName) {
  if (value !== undefined && value !== null && typeof value !== 'string') {
    throw createBadRequestError(`El campo ${fieldName} debe ser texto`);
  }
}

function requirePositiveInt(value, fieldName) {
  if (typeof value !== 'number' || !Number.isInteger(value) || value <= 0) {
    throw createBadRequestError(`El campo ${fieldName} debe ser un número entero positivo`);
  }
}

function validateOptionalBoolean(value, fieldName) {
  if (value !== undefined && typeof value !== 'boolean') {
    throw createBadRequestError(`El campo ${fieldName} debe ser true o false`);
  }
}

function validateEnum(value, allowedValues, fieldName) {
  if (!allowedValues.includes(value)) {
    throw createBadRequestError(
      `El campo ${fieldName} debe ser uno de: ${allowedValues.join(', ')}`
    );
  }
}

function validateValidDate(value, fieldName) {
  requireNonEmptyString(value, fieldName);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw createBadRequestError(`El campo ${fieldName} debe tener formato YYYY-MM-DD`);
  }
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const isRealDate =
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;
  if (!isRealDate) {
    throw createBadRequestError(`El campo ${fieldName} no es una fecha válida`);
  }
}

module.exports = {
  createBadRequestError,
  parseId,
  parseOptionalIntQuery,
  ensureJsonObject,
  requireNonEmptyString,
  validateOptionalString,
  requirePositiveInt,
  validateOptionalBoolean,
  validateEnum,
  validateValidDate,
};
