exports.seed = async function (knex) {
  // Borramos de hijo a padre para respetar las claves foráneas
  await knex('maintenances').del();
  await knex('services').del();
  await knex('devices').del();

  // Insertamos de padre a hijo
  await knex('devices').insert([
    {
      name: 'NAS-Principal',
      type: 'nas',
      location: 'Armario pasillo',
      ip_address: '192.168.1.10',
      is_active: 1,
    },
    {
      name: 'Proxmox-01',
      type: 'server',
      location: 'Estudio',
      ip_address: '192.168.1.20',
      is_active: 1,
    },
    {
      name: 'Router-MikroTik',
      type: 'router',
      location: 'Entrada',
      ip_address: '192.168.1.1',
      is_active: 1,
    },
  ]);

  const devices = await knex('devices').select('id', 'name');
  const idByName = Object.fromEntries(devices.map((d) => [d.name, d.id]));

  await knex('services').insert([
    {
      device_id: idByName['NAS-Principal'],
      name: 'Samba',
      port: 445,
      description: 'Carpetas compartidas en red local',
      is_running: 1,
    },
    {
      device_id: idByName['Proxmox-01'],
      name: 'Docker',
      port: 2375,
      description: 'Contenedores de aplicaciones',
      is_running: 1,
    },
    {
      device_id: idByName['Router-MikroTik'],
      name: 'WireGuard',
      port: 51820,
      description: 'VPN de acceso remoto',
      is_running: 1,
    },
  ]);

  await knex('maintenances').insert([
    {
      device_id: idByName['NAS-Principal'],
      type: 'backup',
      description: 'Copia de seguridad mensual en disco externo',
      maintenance_date: '2026-11-15',
      is_done: 1,
    },
    {
      device_id: idByName['NAS-Principal'],
      type: 'cleaning',
      description: 'Limpieza de filtros de polvo',
      maintenance_date: '2026-12-10',
      is_done: 0,
    },
    {
      device_id: idByName['Proxmox-01'],
      type: 'update',
      description: 'Actualización de paquetes del sistema',
      maintenance_date: '2026-11-28',
      is_done: 1,
    },
    {
      device_id: idByName['Router-MikroTik'],
      type: 'update',
      description: 'Actualizar firmware RouterOS',
      maintenance_date: '2026-12-20',
      is_done: 0,
    },
  ]);
};
