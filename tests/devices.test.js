const request = require('supertest');
const app = require('../src/app');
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

describe('API de dispositivos (/api/devices)', () => {
  describe('GET /api/devices', () => {
    it('devuelve 200 con una lista vacía si no hay dispositivos', async () => {
      const res = await request(app).get('/api/devices');

      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    it('devuelve 200 con la lista de dispositivos creados', async () => {
      await request(app).post('/api/devices').send({
        name: 'nas-principal',
        type: 'nas',
        location: 'Salón',
      });
      await request(app).post('/api/devices').send({
        name: 'router-fibra',
        type: 'router',
        is_active: false,
      });

      const res = await request(app).get('/api/devices');

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);
      expect(res.body[0].name).toBe('nas-principal');
      expect(res.body[0].is_active).toBe(true);
      expect(res.body[1].name).toBe('router-fibra');
      expect(res.body[1].is_active).toBe(false);
    });
  });

  describe('GET /api/devices/:id', () => {
    it('devuelve 200 con el dispositivo solicitado', async () => {
      const created = await request(app).post('/api/devices').send({
        name: 'proxmox-01',
        type: 'server',
        location: 'Rack',
        ip_address: '192.168.1.10',
      });

      const res = await request(app).get(`/api/devices/${created.body.id}`);

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({
        id: created.body.id,
        name: 'proxmox-01',
        type: 'server',
        location: 'Rack',
        ip_address: '192.168.1.10',
        is_active: true,
      });
      expect(res.body.created_at).toBeDefined();
    });

    it.each(['0', '-1', 'abc'])(
      'devuelve 400 si el id no es válido (%s)',
      async (invalidId) => {
        const res = await request(app).get(`/api/devices/${invalidId}`);
        expectErrorResponse(res, 400);
      }
    );

    it('devuelve 404 si el dispositivo no existe', async () => {
      const res = await request(app).get('/api/devices/9999');
      expectErrorResponse(res, 404);
    });
  });

  describe('POST /api/devices', () => {
    it('devuelve 201 al crear un dispositivo con valores por defecto y booleanos', async () => {
      const res = await request(app).post('/api/devices').send({
        name: 'servidor-web',
        type: 'server',
      });

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        id: expect.any(Number),
        name: 'servidor-web',
        type: 'server',
        location: null,
        ip_address: null,
        is_active: true,
      });
      expect(typeof res.body.is_active).toBe('boolean');
      expect(res.body.created_at).toBeDefined();
    });

    it('devuelve 201 respetando is_active cuando se envía como false', async () => {
      const res = await request(app).post('/api/devices').send({
        name: 'switch-taller',
        type: 'switch',
        is_active: false,
      });

      expect(res.status).toBe(201);
      expect(res.body.is_active).toBe(false);
      expect(typeof res.body.is_active).toBe('boolean');
    });

    it('devuelve 409 si ya existe un dispositivo con el mismo name', async () => {
      await request(app).post('/api/devices').send({
        name: 'nas-duplicado',
        type: 'nas',
      });

      const res = await request(app).post('/api/devices').send({
        name: 'nas-duplicado',
        type: 'server',
      });

      expectErrorResponse(res, 409);
    });

    it('devuelve 400 si el body está vacío o no es un objeto', async () => {
      const emptyRes = await request(app).post('/api/devices').send({});
      expectErrorResponse(emptyRes, 400);

      const arrayRes = await request(app).post('/api/devices').send(['server']);
      expectErrorResponse(arrayRes, 400);
    });

    it('devuelve 400 si faltan campos obligatorios (name o type)', async () => {
      const noName = await request(app).post('/api/devices').send({
        type: 'server',
      });
      expectErrorResponse(noName, 400);

      const noType = await request(app).post('/api/devices').send({
        name: 'sin-tipo',
      });
      expectErrorResponse(noType, 400);
    });

    it.each(['', '   '])(
      'devuelve 400 si name está vacío o solo tiene espacios (%p)',
      async (emptyName) => {
        const res = await request(app).post('/api/devices').send({
          name: emptyName,
          type: 'server',
        });
        expectErrorResponse(res, 400);
      }
    );

    it('devuelve 400 si type no es un valor permitido', async () => {
      const res = await request(app).post('/api/devices').send({
        name: 'equipo-raro',
        type: 'laptop',
      });
      expectErrorResponse(res, 400);
    });

    it('devuelve 400 si los campos tienen un tipo incorrecto', async () => {
      const badName = await request(app).post('/api/devices').send({
        name: 123,
        type: 'server',
      });
      expectErrorResponse(badName, 400);

      const badLocation = await request(app).post('/api/devices').send({
        name: 'server-01',
        type: 'server',
        location: 42,
      });
      expectErrorResponse(badLocation, 400);

      const badIp = await request(app).post('/api/devices').send({
        name: 'server-02',
        type: 'server',
        ip_address: true,
      });
      expectErrorResponse(badIp, 400);
    });

    it.each([1, 0, 'true', 'false'])(
      'devuelve 400 si is_active no es un booleano (%p)',
      async (invalidBool) => {
        const res = await request(app).post('/api/devices').send({
          name: `equipo-${String(invalidBool)}`,
          type: 'other',
          is_active: invalidBool,
        });
        expectErrorResponse(res, 400);
      }
    );
  });

  describe('PUT /api/devices/:id', () => {
    it('devuelve 200 al actualizar, pone opcionales no enviados en null y no cambia id ni created_at', async () => {
      const created = await request(app).post('/api/devices').send({
        name: 'equipo-original',
        type: 'server',
        location: 'Despacho',
        ip_address: '192.168.1.50',
        is_active: true,
      });

      const res = await request(app)
        .put(`/api/devices/${created.body.id}`)
        .send({
          id: 9999,
          created_at: '2000-01-01 00:00:00',
          name: 'equipo-editado',
          type: 'nas',
          is_active: false,
        });

      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        id: created.body.id,
        name: 'equipo-editado',
        type: 'nas',
        location: null,
        ip_address: null,
        is_active: false,
        created_at: created.body.created_at,
      });
    });

    it('devuelve 200 al hacer PUT sin is_active y aplica su valor por defecto (true)', async () => {
      const created = await request(app).post('/api/devices').send({
        name: 'equipo-inactivo',
        type: 'server',
        is_active: false,
      });

      const res = await request(app)
        .put(`/api/devices/${created.body.id}`)
        .send({
          name: 'equipo-reactivado',
          type: 'server',
        });

      expect(res.status).toBe(200);
      expect(res.body.is_active).toBe(true);
    });

    it('devuelve 200 al hacer PUT manteniendo su propio name', async () => {
      const created = await request(app).post('/api/devices').send({
        name: 'mismo-nombre',
        type: 'router',
      });

      const res = await request(app)
        .put(`/api/devices/${created.body.id}`)
        .send({
          name: 'mismo-nombre',
          type: 'switch',
        });

      expect(res.status).toBe(200);
      expect(res.body.name).toBe('mismo-nombre');
      expect(res.body.type).toBe('switch');
    });

    it('devuelve 409 al hacer PUT con el name de otro dispositivo', async () => {
      await request(app).post('/api/devices').send({
        name: 'equipo-uno',
        type: 'server',
      });
      const second = await request(app).post('/api/devices').send({
        name: 'equipo-dos',
        type: 'nas',
      });

      const res = await request(app)
        .put(`/api/devices/${second.body.id}`)
        .send({
          name: 'equipo-uno',
          type: 'nas',
        });

      expectErrorResponse(res, 409);
    });

    it.each(['0', '-1', 'abc'])(
      'devuelve 400 si el id no es válido (%s)',
      async (invalidId) => {
        const res = await request(app)
          .put(`/api/devices/${invalidId}`)
          .send({ name: 'test', type: 'server' });
        expectErrorResponse(res, 400);
      }
    );

    it('devuelve 404 si el dispositivo no existe', async () => {
      const res = await request(app).put('/api/devices/9999').send({
        name: 'no-existe',
        type: 'server',
      });
      expectErrorResponse(res, 404);
    });

    it('devuelve 400 en PUT si el body está vacío o no es un objeto', async () => {
      const created = await request(app).post('/api/devices').send({
        name: 'equipo-valido',
        type: 'server',
      });

      const emptyRes = await request(app)
        .put(`/api/devices/${created.body.id}`)
        .send({});
      expectErrorResponse(emptyRes, 400);

      const arrayRes = await request(app)
        .put(`/api/devices/${created.body.id}`)
        .send(['server']);
      expectErrorResponse(arrayRes, 400);
    });

    it('devuelve 400 en PUT si faltan campos obligatorios o type no está permitido', async () => {
      const created = await request(app).post('/api/devices').send({
        name: 'equipo-valido',
        type: 'server',
      });

      const noName = await request(app)
        .put(`/api/devices/${created.body.id}`)
        .send({ type: 'server' });
      expectErrorResponse(noName, 400);

      const noType = await request(app)
        .put(`/api/devices/${created.body.id}`)
        .send({ name: 'equipo-valido' });
      expectErrorResponse(noType, 400);

      const badType = await request(app)
        .put(`/api/devices/${created.body.id}`)
        .send({ name: 'equipo-valido', type: 'invalido' });
      expectErrorResponse(badType, 400);
    });

    it.each(['', '   '])(
      'devuelve 400 en PUT si name está vacío o solo tiene espacios (%p)',
      async (emptyName) => {
        const created = await request(app).post('/api/devices').send({
          name: 'equipo-valido',
          type: 'server',
        });

        const res = await request(app)
          .put(`/api/devices/${created.body.id}`)
          .send({ name: emptyName, type: 'server' });
        expectErrorResponse(res, 400);
      }
    );

    it('devuelve 400 en PUT si los campos tienen un tipo incorrecto', async () => {
      const created = await request(app).post('/api/devices').send({
        name: 'equipo-valido',
        type: 'server',
      });

      const badName = await request(app)
        .put(`/api/devices/${created.body.id}`)
        .send({ name: 123, type: 'server' });
      expectErrorResponse(badName, 400);

      const badLocation = await request(app)
        .put(`/api/devices/${created.body.id}`)
        .send({ name: 'equipo-valido', type: 'server', location: 99 });
      expectErrorResponse(badLocation, 400);
    });

    it.each([1, 0, 'true', 'false'])(
      'devuelve 400 en PUT si is_active no es un booleano (%p)',
      async (invalidBool) => {
        const created = await request(app).post('/api/devices').send({
          name: 'equipo-valido',
          type: 'server',
        });

        const res = await request(app)
          .put(`/api/devices/${created.body.id}`)
          .send({
            name: 'equipo-valido',
            type: 'server',
            is_active: invalidBool,
          });
        expectErrorResponse(res, 400);
      }
    );
  });

  describe('DELETE /api/devices/:id', () => {
    it('devuelve 204 sin cuerpo y luego GET por id devuelve 404', async () => {
      const created = await request(app).post('/api/devices').send({
        name: 'equipo-borrar',
        type: 'other',
      });

      const deleteRes = await request(app).delete(`/api/devices/${created.body.id}`);
      expect(deleteRes.status).toBe(204);
      expect(deleteRes.text).toBe('');

      const getRes = await request(app).get(`/api/devices/${created.body.id}`);
      expectErrorResponse(getRes, 404);
    });

    it.each(['0', '-1', 'abc'])(
      'devuelve 400 si el id no es válido (%s)',
      async (invalidId) => {
        const res = await request(app).delete(`/api/devices/${invalidId}`);
        expectErrorResponse(res, 400);
      }
    );

    it('devuelve 404 si el dispositivo no existe', async () => {
      const res = await request(app).delete('/api/devices/9999');
      expectErrorResponse(res, 404);
    });
  });

  describe('Borrado en cascada', () => {
    it('al borrar un dispositivo se borran también sus servicios y mantenimientos', async () => {
      const deviceRes = await request(app).post('/api/devices').send({
        name: 'servidor-cascada',
        type: 'server',
      });
      const deviceId = deviceRes.body.id;

      const serviceRes = await request(app).post('/api/services').send({
        device_id: deviceId,
        name: 'Nginx',
        port: 80,
      });
      const maintenanceRes = await request(app).post('/api/maintenances').send({
        device_id: deviceId,
        type: 'cleaning',
        description: 'Limpieza de ventiladores',
        maintenance_date: '2026-03-15',
      });

      const deleteRes = await request(app).delete(`/api/devices/${deviceId}`);
      expect(deleteRes.status).toBe(204);

      const getService = await request(app).get(`/api/services/${serviceRes.body.id}`);
      expectErrorResponse(getService, 404);

      const getMaintenance = await request(app).get(
        `/api/maintenances/${maintenanceRes.body.id}`
      );
      expectErrorResponse(getMaintenance, 404);

      const servicesList = await request(app).get('/api/services');
      expect(servicesList.status).toBe(200);
      expect(servicesList.body).toEqual([]);

      const maintenancesList = await request(app).get('/api/maintenances');
      expect(maintenancesList.status).toBe(200);
      expect(maintenancesList.body).toEqual([]);
    });
  });
});
