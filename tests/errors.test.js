const request = require('supertest');
const app = require('../src/app');
const devicesService = require('../src/services/devices.service');
const {
  setupDatabase,
  clearDatabase,
  closeDatabase,
  expectErrorResponse,
} = require('./helpers');

beforeAll(async () => {
  await setupDatabase();
});

beforeEach(async () => {
  await clearDatabase();
});

afterAll(async () => {
  await closeDatabase();
});

describe('Gestión centralizada de errores', () => {
  it('devuelve 400 con { error: "JSON no válido" } cuando el JSON está mal formado', async () => {
    const res = await request(app)
      .post('/api/devices')
      .set('Content-Type', 'application/json')
      .send('{ "name": ');

    expectErrorResponse(res, 400);
    expect(res.body).toEqual({ error: 'JSON no válido' });
  });

  it('devuelve 500 con { error: "Error interno del servidor" } sin detalles internos ni stack ante un fallo inesperado', async () => {
    const internalMessage = 'Detalle interno de SQLite que no debe filtrarse';
    const serviceSpy = jest
      .spyOn(devicesService, 'listDevices')
      .mockRejectedValueOnce(new Error(internalMessage));
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    try {
      const res = await request(app).get('/api/devices');

      expectErrorResponse(res, 500);
      expect(res.body).toEqual({ error: 'Error interno del servidor' });
      expect(res.text).not.toContain(internalMessage);
      expect(res.body.stack).toBeUndefined();
    } finally {
      serviceSpy.mockRestore();
      consoleSpy.mockRestore();
    }
  });
});
