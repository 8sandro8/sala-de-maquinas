exports.up = function (knex) {
  return knex.schema.createTable('devices', (table) => {
    table.increments('id');
    table.text('name').notNullable().unique();
    table.text('type').notNullable();
    table.text('location');
    table.text('ip_address');
    table.integer('is_active').notNullable().defaultTo(1);
    table.datetime('created_at').notNullable().defaultTo(knex.fn.now());

    // Restricciones para valores permitidos en SQLite
    table.check("type IN ('server', 'nas', 'router', 'switch', 'other')");
    table.check('is_active IN (0, 1)');
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('devices');
};
