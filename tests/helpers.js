const db = require('../src/db');

// Ejecuta las migraciones sobre la base de datos en memoria
async function setupDatabase() {
  await db.migrate.latest();
}

// Limpia las tablas en orden inverso a las claves foráneas
async function clearDatabase() {
  await db('maintenances').del();
  await db('services').del();
  await db('devices').del();
}

// Cierra la conexión de Knex al terminar la suite
async function closeDatabase() {
  await db.destroy();
}

// Comprueba el código de estado y que el error tenga el formato { error: texto }
function expectErrorResponse(res, statusCode) {
  expect(res.status).toBe(statusCode);
  expect(res.body).toEqual({ error: expect.any(String) });
  expect(res.body.error.trim().length).toBeGreaterThan(0);
}

module.exports = {
  setupDatabase,
  clearDatabase,
  closeDatabase,
  expectErrorResponse,
};
