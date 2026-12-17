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

// Crea un dispositivo auxiliar para las pruebas que necesitan device_id válido
async function createTestDevice(name = 'servidor-base') {
  const res = await request(app).post('/api/devices').send({
    name,
    type: 'server',
  });
  return res.body;
}

describe('API de servicios (/api/services)', () => {
  describe('GET /api/services', () => {
    it('devuelve 200 con una lista vacía si no hay servicios', async () => {
      const res = await request(app).get('/api/services');

      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    it('devuelve 200 con todos los servicios y permite filtrar por ?device_id=', async () => {
      const device1 = await createTestDevice('equipo-1');
      const device2 = await createTestDevice('equipo-2');

      await request(app).post('/api/services').send({
        device_id: device1.id,
        name: 'SSH',
        port: 22,
      });
      await request(app).post('/api/services').send({
        device_id: device2.id,
        name: 'Docker',
        is_running: false,
      });

      const allRes = await request(app).get('/api/services');
      expect(allRes.status).toBe(200);
      expect(allRes.body).toHaveLength(2);

      const filteredRes = await request(app).get(`/api/services?device_id=${device1.id}`);
      expect(filteredRes.status).toBe(200);
      expect(filteredRes.body).toHaveLength(1);
      expect(filteredRes.body[0].name).toBe('SSH');
      expect(filteredRes.body[0].device_id).toBe(device1.id);
    });

    it.each(['abc', '1.5'])(
      'devuelve 400 si el filtro ?device_id= no es un entero (?device_id=%s)',
      async (invalidQuery) => {
        const res = await request(app).get(`/api/services?device_id=${invalidQuery}`);
        expectErrorResponse(res, 400);
      }
    );

    it('devuelve 200 con lista vacía si el filtro es ?device_id=0', async () => {
      const device = await createTestDevice('equipo-con-servicio');
      await request(app).post('/api/services').send({
        device_id: device.id,
        name: 'SSH',
      });

      const res = await request(app).get('/api/services?device_id=0');

      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });
  });

  describe('GET /api/services/:id', () => {
    it('devuelve 200 con el servicio solicitado', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/services').send({
        device_id: device.id,
        name: 'Jellyfin',
        port: 8096,
        description: 'Servidor multimedia',
      });

      const res = await request(app).get(`/api/services/${created.body.id}`);

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({
        id: created.body.id,
        device_id: device.id,
        name: 'Jellyfin',
        port: 8096,
        description: 'Servidor multimedia',
        is_running: true,
      });
      expect(res.body.created_at).toBeDefined();
    });

    it.each(['0', '-1', 'abc'])(
      'devuelve 400 si el id no es válido (%s)',
      async (invalidId) => {
        const res = await request(app).get(`/api/services/${invalidId}`);
        expectErrorResponse(res, 400);
      }
    );

    it('devuelve 404 si el servicio no existe', async () => {
      const res = await request(app).get('/api/services/9999');
      expectErrorResponse(res, 404);
    });
  });

  describe('POST /api/services', () => {
    it('devuelve 201 al crear un servicio con valores por defecto y port sin enviar', async () => {
      const device = await createTestDevice();

      const res = await request(app).post('/api/services').send({
        device_id: device.id,
        name: 'Pi-hole',
      });

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        id: expect.any(Number),
        device_id: device.id,
        name: 'Pi-hole',
        port: null,
        description: null,
        is_running: true,
      });
      expect(typeof res.body.is_running).toBe('boolean');
      expect(res.body.created_at).toBeDefined();
    });

    it('devuelve 201 cuando port es null y is_running es false', async () => {
      const device = await createTestDevice();

      const res = await request(app).post('/api/services').send({
        device_id: device.id,
        name: 'WireGuard',
        port: null,
        is_running: false,
      });

      expect(res.status).toBe(201);
      expect(res.body.port).toBeNull();
      expect(res.body.is_running).toBe(false);
      expect(typeof res.body.is_running).toBe('boolean');
    });

    it.each([1, 8080, 65535])(
      'devuelve 201 cuando port es un entero válido en rango (%p)',
      async (validPort) => {
        const device = await createTestDevice();

        const res = await request(app).post('/api/services').send({
          device_id: device.id,
          name: `Servicio-${validPort}`,
          port: validPort,
        });

        expect(res.status).toBe(201);
        expect(res.body.port).toBe(validPort);
      }
    );

    it.each([0, 70000, '80', 1.5])(
      'devuelve 400 si port está fuera de rango o no es un entero (%p)',
      async (invalidPort) => {
        const device = await createTestDevice();

        const res = await request(app).post('/api/services').send({
          device_id: device.id,
          name: 'Servicio-puerto-malo',
          port: invalidPort,
        });
        expectErrorResponse(res, 400);
      }
    );

    it('devuelve 400 si device_id no existe o viene como texto', async () => {
      const notFoundDevice = await request(app).post('/api/services').send({
        device_id: 9999,
        name: 'Sin dispositivo',
      });
      expectErrorResponse(notFoundDevice, 400);

      const textDeviceId = await request(app).post('/api/services').send({
        device_id: '1',
        name: 'Device como texto',
      });
      expectErrorResponse(textDeviceId, 400);
    });

    it('devuelve 400 si el body está vacío, no es objeto o faltan campos obligatorios', async () => {
      const device = await createTestDevice();

      expectErrorResponse(await request(app).post('/api/services').send({}), 400);
      expectErrorResponse(await request(app).post('/api/services').send([]), 400);

      const missingName = await request(app).post('/api/services').send({
        device_id: device.id,
      });
      expectErrorResponse(missingName, 400);

      const missingDeviceId = await request(app).post('/api/services').send({
        name: 'Sin device_id',
      });
      expectErrorResponse(missingDeviceId, 400);
    });

    it.each(['', '   '])(
      'devuelve 400 si name está vacío o solo tiene espacios (%p)',
      async (emptyName) => {
        const device = await createTestDevice();

        const res = await request(app).post('/api/services').send({
          device_id: device.id,
          name: emptyName,
        });
        expectErrorResponse(res, 400);
      }
    );

    it('devuelve 400 si los campos tienen un tipo incorrecto', async () => {
      const device = await createTestDevice();

      const badName = await request(app).post('/api/services').send({
        device_id: device.id,
        name: 1234,
      });
      expectErrorResponse(badName, 400);

      const badDescription = await request(app).post('/api/services').send({
        device_id: device.id,
        name: 'Nginx',
        description: 99,
      });
      expectErrorResponse(badDescription, 400);
    });

    it.each([1, 0, 'true', 'false'])(
      'devuelve 400 si is_running no es un booleano (%p)',
      async (invalidBool) => {
        const device = await createTestDevice();

        const res = await request(app).post('/api/services').send({
          device_id: device.id,
          name: 'Nginx',
          is_running: invalidBool,
        });
        expectErrorResponse(res, 400);
      }
    );
  });

  describe('PUT /api/services/:id', () => {
    it('devuelve 200 al actualizar, deja opcionales no enviados en null y no cambia id ni created_at', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/services').send({
        device_id: device.id,
        name: 'Grafana',
        port: 3000,
        description: 'Monitorización',
        is_running: true,
      });

      const res = await request(app)
        .put(`/api/services/${created.body.id}`)
        .send({
          id: 9999,
          created_at: '2000-01-01 00:00:00',
          device_id: device.id,
          name: 'Grafana-v2',
          is_running: false,
        });

      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        id: created.body.id,
        device_id: device.id,
        name: 'Grafana-v2',
        port: null,
        description: null,
        is_running: false,
        created_at: created.body.created_at,
      });
    });

    it('devuelve 200 al hacer PUT sin is_running y aplica su valor por defecto (true)', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/services').send({
        device_id: device.id,
        name: 'Redis',
        is_running: false,
      });

      const res = await request(app)
        .put(`/api/services/${created.body.id}`)
        .send({
          device_id: device.id,
          name: 'Redis',
        });

      expect(res.status).toBe(200);
      expect(res.body.is_running).toBe(true);
    });

    it('devuelve 200 al cambiar device_id a otro dispositivo existente', async () => {
      const device1 = await createTestDevice('equipo-origen');
      const device2 = await createTestDevice('equipo-destino');
      const created = await request(app).post('/api/services').send({
        device_id: device1.id,
        name: 'PostgreSQL',
        port: 5432,
      });

      const res = await request(app)
        .put(`/api/services/${created.body.id}`)
        .send({
          device_id: device2.id,
          name: 'PostgreSQL',
          port: 5432,
        });

      expect(res.status).toBe(200);
      expect(res.body.device_id).toBe(device2.id);
    });

    it('devuelve 400 si en PUT el device_id no existe o es texto', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/services').send({
        device_id: device.id,
        name: 'Samba',
      });

      const missingDevice = await request(app)
        .put(`/api/services/${created.body.id}`)
        .send({
          device_id: 9999,
          name: 'Samba',
        });
      expectErrorResponse(missingDevice, 400);

      const textDevice = await request(app)
        .put(`/api/services/${created.body.id}`)
        .send({
          device_id: '1',
          name: 'Samba',
        });
      expectErrorResponse(textDevice, 400);
    });

    it('devuelve 400 en PUT si el body está vacío o no es un objeto', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/services').send({
        device_id: device.id,
        name: 'Samba',
      });

      expectErrorResponse(
        await request(app).put(`/api/services/${created.body.id}`).send({}),
        400
      );
      expectErrorResponse(
        await request(app).put(`/api/services/${created.body.id}`).send([]),
        400
      );
    });

    it('devuelve 400 en PUT si faltan campos obligatorios o tienen tipo incorrecto', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/services').send({
        device_id: device.id,
        name: 'Samba',
      });

      const missingName = await request(app)
        .put(`/api/services/${created.body.id}`)
        .send({ device_id: device.id });
      expectErrorResponse(missingName, 400);

      const missingDeviceId = await request(app)
        .put(`/api/services/${created.body.id}`)
        .send({ name: 'Samba' });
      expectErrorResponse(missingDeviceId, 400);

      const badName = await request(app)
        .put(`/api/services/${created.body.id}`)
        .send({ device_id: device.id, name: 123 });
      expectErrorResponse(badName, 400);

      const badDescription = await request(app)
        .put(`/api/services/${created.body.id}`)
        .send({ device_id: device.id, name: 'Samba', description: true });
      expectErrorResponse(badDescription, 400);
    });

    it.each(['', '   '])(
      'devuelve 400 en PUT si name está vacío o solo tiene espacios (%p)',
      async (emptyName) => {
        const device = await createTestDevice();
        const created = await request(app).post('/api/services').send({
          device_id: device.id,
          name: 'Samba',
        });

        const res = await request(app)
          .put(`/api/services/${created.body.id}`)
          .send({ device_id: device.id, name: emptyName });
        expectErrorResponse(res, 400);
      }
    );

    it.each([0, 70000, '80', 1.5])(
      'devuelve 400 en PUT si port es inválido (%p)',
      async (invalidPort) => {
        const device = await createTestDevice();
        const created = await request(app).post('/api/services').send({
          device_id: device.id,
          name: 'Samba',
        });

        const res = await request(app)
          .put(`/api/services/${created.body.id}`)
          .send({
            device_id: device.id,
            name: 'Samba',
            port: invalidPort,
          });
        expectErrorResponse(res, 400);
      }
    );

    it.each([1, 0, 'true', 'false'])(
      'devuelve 400 en PUT si is_running no es un booleano (%p)',
      async (invalidBool) => {
        const device = await createTestDevice();
        const created = await request(app).post('/api/services').send({
          device_id: device.id,
          name: 'Samba',
        });

        const res = await request(app)
          .put(`/api/services/${created.body.id}`)
          .send({
            device_id: device.id,
            name: 'Samba',
            is_running: invalidBool,
          });
        expectErrorResponse(res, 400);
      }
    );

    it.each(['0', '-1', 'abc'])(
      'devuelve 400 si el id no es válido (%s)',
      async (invalidId) => {
        const device = await createTestDevice();

        const res = await request(app)
          .put(`/api/services/${invalidId}`)
          .send({ device_id: device.id, name: 'Test' });
        expectErrorResponse(res, 400);
      }
    );

    it('devuelve 404 si el servicio no existe', async () => {
      const device = await createTestDevice();
      const res = await request(app).put('/api/services/9999').send({
        device_id: device.id,
        name: 'No existe',
      });
      expectErrorResponse(res, 404);
    });
  });

  describe('DELETE /api/services/:id', () => {
    it('devuelve 204 sin cuerpo y luego GET por id devuelve 404', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/services').send({
        device_id: device.id,
        name: 'Servicio temporal',
      });

      const deleteRes = await request(app).delete(`/api/services/${created.body.id}`);
      expect(deleteRes.status).toBe(204);
      expect(deleteRes.text).toBe('');

      const getRes = await request(app).get(`/api/services/${created.body.id}`);
      expectErrorResponse(getRes, 404);
    });

    it.each(['0', '-1', 'abc'])(
      'devuelve 400 si el id no es válido (%s)',
      async (invalidId) => {
        const res = await request(app).delete(`/api/services/${invalidId}`);
        expectErrorResponse(res, 400);
      }
    );

    it('devuelve 404 si el servicio no existe', async () => {
      const res = await request(app).delete('/api/services/9999');
      expectErrorResponse(res, 404);
    });
  });
});
