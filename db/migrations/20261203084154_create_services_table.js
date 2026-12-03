exports.up = function (knex) {
  return knex.schema.createTable('services', (table) => {
    table.increments('id');
    table
      .integer('device_id')
      .notNullable()
      .references('id')
      .inTable('devices')
      .onDelete('CASCADE');
    table.text('name').notNullable();
    table.integer('port');
    table.text('description');
    table.integer('is_running').notNullable().defaultTo(1);
    table.datetime('created_at').notNullable().defaultTo(knex.fn.now());

    table.check('port IS NULL OR (port >= 1 AND port <= 65535)');
    table.check('is_running IN (0, 1)');
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('services');
};
