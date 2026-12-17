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

describe('API de mantenimientos (/api/maintenances)', () => {
  describe('GET /api/maintenances', () => {
    it('devuelve 200 con una lista vacía si no hay mantenimientos', async () => {
      const res = await request(app).get('/api/maintenances');

      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    it('devuelve 200 con todos los mantenimientos y permite filtrar por ?device_id=', async () => {
      const device1 = await createTestDevice('equipo-1');
      const device2 = await createTestDevice('equipo-2');

      await request(app).post('/api/maintenances').send({
        device_id: device1.id,
        type: 'update',
        description: 'Actualizar sistema operativo',
        maintenance_date: '2026-03-01',
      });
      await request(app).post('/api/maintenances').send({
        device_id: device2.id,
        type: 'backup',
        description: 'Copia mensual',
        maintenance_date: '2026-03-05',
        is_done: true,
      });

      const allRes = await request(app).get('/api/maintenances');
      expect(allRes.status).toBe(200);
      expect(allRes.body).toHaveLength(2);

      const filteredRes = await request(app).get(
        `/api/maintenances?device_id=${device1.id}`
      );
      expect(filteredRes.status).toBe(200);
      expect(filteredRes.body).toHaveLength(1);
      expect(filteredRes.body[0].description).toBe('Actualizar sistema operativo');
      expect(filteredRes.body[0].device_id).toBe(device1.id);
    });

    it.each(['abc', '1.5'])(
      'devuelve 400 si el filtro ?device_id= no es un entero (?device_id=%s)',
      async (invalidQuery) => {
        const res = await request(app).get(`/api/maintenances?device_id=${invalidQuery}`);
        expectErrorResponse(res, 400);
      }
    );

    it('devuelve 200 con lista vacía si el filtro es ?device_id=0', async () => {
      const device = await createTestDevice('equipo-con-mantenimiento');
      await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'update',
        description: 'Parche de seguridad',
        maintenance_date: '2026-03-01',
      });

      const res = await request(app).get('/api/maintenances?device_id=0');

      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });
  });

  describe('GET /api/maintenances/:id', () => {
    it('devuelve 200 con el mantenimiento solicitado', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'cleaning',
        description: 'Limpiar filtros',
        maintenance_date: '2026-04-10',
      });

      const res = await request(app).get(`/api/maintenances/${created.body.id}`);

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({
        id: created.body.id,
        device_id: device.id,
        type: 'cleaning',
        description: 'Limpiar filtros',
        maintenance_date: '2026-04-10',
        is_done: false,
      });
      expect(res.body.created_at).toBeDefined();
    });

    it.each(['0', '-1', 'abc'])(
      'devuelve 400 si el id no es válido (%s)',
      async (invalidId) => {
        const res = await request(app).get(`/api/maintenances/${invalidId}`);
        expectErrorResponse(res, 400);
      }
    );

    it('devuelve 404 si el mantenimiento no existe', async () => {
      const res = await request(app).get('/api/maintenances/9999');
      expectErrorResponse(res, 404);
    });
  });

  describe('POST /api/maintenances', () => {
    it('devuelve 201 al crear un mantenimiento con is_done por defecto en false', async () => {
      const device = await createTestDevice();

      const res = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'repair',
        description: 'Cambiar disco duro',
        maintenance_date: '2026-05-20',
      });

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        id: expect.any(Number),
        device_id: device.id,
        type: 'repair',
        description: 'Cambiar disco duro',
        maintenance_date: '2026-05-20',
        is_done: false,
      });
      expect(typeof res.body.is_done).toBe('boolean');
      expect(res.body.created_at).toBeDefined();
    });

    it('devuelve 201 respetando is_done cuando se envía como true', async () => {
      const device = await createTestDevice();

      const res = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'other',
        description: 'Revisar cables',
        maintenance_date: '2026-06-01',
        is_done: true,
      });

      expect(res.status).toBe(201);
      expect(res.body.is_done).toBe(true);
      expect(typeof res.body.is_done).toBe('boolean');
    });

    it.each(['15-03-2026', '2026/03/15', '2026-3-1', 'no-fecha', '2026-02-30'])(
      'devuelve 400 si maintenance_date es incorrecta o imposible (%s)',
      async (badDate) => {
        const device = await createTestDevice();

        const res = await request(app).post('/api/maintenances').send({
          device_id: device.id,
          type: 'update',
          description: 'Prueba fecha',
          maintenance_date: badDate,
        });
        expectErrorResponse(res, 400);
      }
    );

    it('devuelve 400 si device_id no existe o viene como texto', async () => {
      const notFoundDevice = await request(app).post('/api/maintenances').send({
        device_id: 9999,
        type: 'update',
        description: 'Sin dispositivo',
        maintenance_date: '2026-03-10',
      });
      expectErrorResponse(notFoundDevice, 400);

      const textDeviceId = await request(app).post('/api/maintenances').send({
        device_id: '1',
        type: 'update',
        description: 'Device como texto',
        maintenance_date: '2026-03-10',
      });
      expectErrorResponse(textDeviceId, 400);
    });

    it('devuelve 400 si el body está vacío, no es objeto o faltan campos obligatorios', async () => {
      const device = await createTestDevice();

      expectErrorResponse(await request(app).post('/api/maintenances').send({}), 400);
      expectErrorResponse(await request(app).post('/api/maintenances').send([]), 400);

      const missingDescription = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'update',
        maintenance_date: '2026-03-10',
      });
      expectErrorResponse(missingDescription, 400);

      const missingDate = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'update',
        description: 'Sin fecha',
      });
      expectErrorResponse(missingDate, 400);
    });

    it.each(['', '   '])(
      'devuelve 400 si description está vacío o solo tiene espacios (%p)',
      async (emptyDescription) => {
        const device = await createTestDevice();

        const res = await request(app).post('/api/maintenances').send({
          device_id: device.id,
          type: 'update',
          description: emptyDescription,
          maintenance_date: '2026-03-10',
        });
        expectErrorResponse(res, 400);
      }
    );

    it('devuelve 400 si type no está permitido o los tipos son incorrectos', async () => {
      const device = await createTestDevice();

      const badType = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'upgrade',
        description: 'Tipo no permitido',
        maintenance_date: '2026-03-10',
      });
      expectErrorResponse(badType, 400);

      const badDescriptionType = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'update',
        description: 123,
        maintenance_date: '2026-03-10',
      });
      expectErrorResponse(badDescriptionType, 400);
    });

    it.each([1, 0, 'true', 'false'])(
      'devuelve 400 si is_done no es un booleano (%p)',
      async (invalidBool) => {
        const device = await createTestDevice();

        const res = await request(app).post('/api/maintenances').send({
          device_id: device.id,
          type: 'update',
          description: 'Booleano inválido',
          maintenance_date: '2026-03-10',
          is_done: invalidBool,
        });
        expectErrorResponse(res, 400);
      }
    );
  });

  describe('PUT /api/maintenances/:id', () => {
    it('devuelve 200 al actualizar, aplica is_done por defecto si no se envía y no cambia id ni created_at', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'backup',
        description: 'Copia inicial',
        maintenance_date: '2026-03-01',
        is_done: true,
      });

      const res = await request(app)
        .put(`/api/maintenances/${created.body.id}`)
        .send({
          id: 9999,
          created_at: '2000-01-01 00:00:00',
          device_id: device.id,
          type: 'repair',
          description: 'Copia y revisión',
          maintenance_date: '2026-03-02',
        });

      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        id: created.body.id,
        device_id: device.id,
        type: 'repair',
        description: 'Copia y revisión',
        maintenance_date: '2026-03-02',
        is_done: false,
        created_at: created.body.created_at,
      });
    });

    it('devuelve 200 al cambiar device_id a otro dispositivo existente', async () => {
      const device1 = await createTestDevice('equipo-origen');
      const device2 = await createTestDevice('equipo-destino');
      const created = await request(app).post('/api/maintenances').send({
        device_id: device1.id,
        type: 'cleaning',
        description: 'Cambio de equipo',
        maintenance_date: '2026-03-10',
      });

      const res = await request(app)
        .put(`/api/maintenances/${created.body.id}`)
        .send({
          device_id: device2.id,
          type: 'cleaning',
          description: 'Cambio de equipo',
          maintenance_date: '2026-03-10',
        });

      expect(res.status).toBe(200);
      expect(res.body.device_id).toBe(device2.id);
    });

    it('devuelve 400 si en PUT el device_id no existe o es texto', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'update',
        description: 'Parche',
        maintenance_date: '2026-03-10',
      });

      const missingDevice = await request(app)
        .put(`/api/maintenances/${created.body.id}`)
        .send({
          device_id: 9999,
          type: 'update',
          description: 'Parche',
          maintenance_date: '2026-03-10',
        });
      expectErrorResponse(missingDevice, 400);

      const textDevice = await request(app)
        .put(`/api/maintenances/${created.body.id}`)
        .send({
          device_id: '1',
          type: 'update',
          description: 'Parche',
          maintenance_date: '2026-03-10',
        });
      expectErrorResponse(textDevice, 400);
    });

    it('devuelve 400 en PUT si el body está vacío o no es un objeto', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'update',
        description: 'Parche',
        maintenance_date: '2026-03-10',
      });

      expectErrorResponse(
        await request(app).put(`/api/maintenances/${created.body.id}`).send({}),
        400
      );
      expectErrorResponse(
        await request(app).put(`/api/maintenances/${created.body.id}`).send([]),
        400
      );
    });

    it('devuelve 400 en PUT si faltan campos obligatorios, type no está permitido o tipos son incorrectos', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'update',
        description: 'Parche',
        maintenance_date: '2026-03-10',
      });

      const missingDescription = await request(app)
        .put(`/api/maintenances/${created.body.id}`)
        .send({
          device_id: device.id,
          type: 'update',
          maintenance_date: '2026-03-10',
        });
      expectErrorResponse(missingDescription, 400);

      const missingDate = await request(app)
        .put(`/api/maintenances/${created.body.id}`)
        .send({
          device_id: device.id,
          type: 'update',
          description: 'Parche',
        });
      expectErrorResponse(missingDate, 400);

      const badType = await request(app)
        .put(`/api/maintenances/${created.body.id}`)
        .send({
          device_id: device.id,
          type: 'upgrade',
          description: 'Parche',
          maintenance_date: '2026-03-10',
        });
      expectErrorResponse(badType, 400);

      const badDescription = await request(app)
        .put(`/api/maintenances/${created.body.id}`)
        .send({
          device_id: device.id,
          type: 'update',
          description: 123,
          maintenance_date: '2026-03-10',
        });
      expectErrorResponse(badDescription, 400);
    });

    it.each(['', '   '])(
      'devuelve 400 en PUT si description está vacío o solo tiene espacios (%p)',
      async (emptyDescription) => {
        const device = await createTestDevice();
        const created = await request(app).post('/api/maintenances').send({
          device_id: device.id,
          type: 'update',
          description: 'Parche',
          maintenance_date: '2026-03-10',
        });

        const res = await request(app)
          .put(`/api/maintenances/${created.body.id}`)
          .send({
            device_id: device.id,
            type: 'update',
            description: emptyDescription,
            maintenance_date: '2026-03-10',
          });
        expectErrorResponse(res, 400);
      }
    );

    it.each(['15-03-2026', '2026/03/15', '2026-3-1', 'no-fecha', '2026-02-30'])(
      'devuelve 400 en PUT si maintenance_date es incorrecta o imposible (%s)',
      async (badDate) => {
        const device = await createTestDevice();
        const created = await request(app).post('/api/maintenances').send({
          device_id: device.id,
          type: 'update',
          description: 'Parche',
          maintenance_date: '2026-03-10',
        });

        const res = await request(app)
          .put(`/api/maintenances/${created.body.id}`)
          .send({
            device_id: device.id,
            type: 'update',
            description: 'Parche',
            maintenance_date: badDate,
          });
        expectErrorResponse(res, 400);
      }
    );

    it.each([1, 0, 'true', 'false'])(
      'devuelve 400 en PUT si is_done no es un booleano (%p)',
      async (invalidBool) => {
        const device = await createTestDevice();
        const created = await request(app).post('/api/maintenances').send({
          device_id: device.id,
          type: 'update',
          description: 'Parche',
          maintenance_date: '2026-03-10',
        });

        const res = await request(app)
          .put(`/api/maintenances/${created.body.id}`)
          .send({
            device_id: device.id,
            type: 'update',
            description: 'Parche',
            maintenance_date: '2026-03-10',
            is_done: invalidBool,
          });
        expectErrorResponse(res, 400);
      }
    );

    it.each(['0', '-1', 'abc'])(
      'devuelve 400 si el id no es válido (%s)',
      async (invalidId) => {
        const device = await createTestDevice();

        const res = await request(app)
          .put(`/api/maintenances/${invalidId}`)
          .send({
            device_id: device.id,
            type: 'update',
            description: 'Test',
            maintenance_date: '2026-03-10',
          });
        expectErrorResponse(res, 400);
      }
    );

    it('devuelve 404 si el mantenimiento no existe', async () => {
      const device = await createTestDevice();
      const res = await request(app).put('/api/maintenances/9999').send({
        device_id: device.id,
        type: 'update',
        description: 'No existe',
        maintenance_date: '2026-03-10',
      });
      expectErrorResponse(res, 404);
    });
  });

  describe('DELETE /api/maintenances/:id', () => {
    it('devuelve 204 sin cuerpo y luego GET por id devuelve 404', async () => {
      const device = await createTestDevice();
      const created = await request(app).post('/api/maintenances').send({
        device_id: device.id,
        type: 'other',
        description: 'Tarea temporal',
        maintenance_date: '2026-03-10',
      });

      const deleteRes = await request(app).delete(`/api/maintenances/${created.body.id}`);
      expect(deleteRes.status).toBe(204);
      expect(deleteRes.text).toBe('');

      const getRes = await request(app).get(`/api/maintenances/${created.body.id}`);
      expectErrorResponse(getRes, 404);
    });

    it.each(['0', '-1', 'abc'])(
      'devuelve 400 si el id no es válido (%s)',
      async (invalidId) => {
        const res = await request(app).delete(`/api/maintenances/${invalidId}`);
        expectErrorResponse(res, 400);
      }
    );

    it('devuelve 404 si el mantenimiento no existe', async () => {
      const res = await request(app).delete('/api/maintenances/9999');
      expectErrorResponse(res, 404);
    });
  });
});
