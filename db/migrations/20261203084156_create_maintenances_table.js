exports.up = function (knex) {
  return knex.schema.createTable('maintenances', (table) => {
    table.increments('id');
    table
      .integer('device_id')
      .notNullable()
      .references('id')
      .inTable('devices')
      .onDelete('CASCADE');
    table.text('type').notNullable();
    table.text('description').notNullable();
    table.text('maintenance_date').notNullable();
    table.integer('is_done').notNullable().defaultTo(0);
    table.datetime('created_at').notNullable().defaultTo(knex.fn.now());

    table.check("type IN ('update', 'cleaning', 'backup', 'repair', 'other')");
    table.check('is_done IN (0, 1)');
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('maintenances');
};
