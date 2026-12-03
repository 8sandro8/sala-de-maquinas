const fs = require('fs');
const path = require('path');

const env = process.env.NODE_ENV || 'development';

// La carpeta data/ no se sube a Git, así que la creamos si no existe en development
if (env === 'development') {
  const dataDir = path.join(__dirname, 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

// SQLite desactiva las claves foráneas por defecto; hay que activarlas en cada conexión
const poolConfig = {
  afterCreate: (conn, done) => {
    conn.run('PRAGMA foreign_keys = ON', done);
  },
};

module.exports = {
  development: {
    client: 'sqlite3',
    connection: {
      filename: path.join(__dirname, 'data', 'homelab.sqlite3'),
    },
    useNullAsDefault: true,
    migrations: {
      directory: path.join(__dirname, 'db', 'migrations'),
    },
    seeds: {
      directory: path.join(__dirname, 'db', 'seeds'),
    },
    pool: poolConfig,
  },

  test: {
    client: 'sqlite3',
    connection: ':memory:',
    useNullAsDefault: true,
    migrations: {
      directory: path.join(__dirname, 'db', 'migrations'),
    },
    seeds: {
      directory: path.join(__dirname, 'db', 'seeds'),
    },
    pool: {
      ...poolConfig,
      // Una sola conexión porque cada conexión a :memory: es una base de datos distinta
      min: 1,
      max: 1,
    },
  },
};
