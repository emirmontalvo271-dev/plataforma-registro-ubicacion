
require('dotenv').config({
  path: require('path').join(__dirname, '.env')
});

const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(
  __dirname,
  process.env.DB_PATH || 'database.sqlite'
);

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error al conectar con SQLite:', err.message);
  } else {
    console.log('Conectado a la base de datos SQLite.');
  }
});

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS puntos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      categoria TEXT NOT NULL,
      descripcion TEXT NOT NULL,
      latitud REAL NOT NULL,
      longitud REAL NOT NULL,
      creado_en DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error('Error al crear la tabla puntos:', err.message);
    } else {
      db.get('SELECT COUNT(*) AS total FROM puntos', (countErr, row) => {
        if (!countErr && row.total === 0) {
          const stmt = db.prepare(`
            INSERT INTO puntos (nombre, categoria, descripcion, latitud, longitud)
            VALUES (?, ?, ?, ?, ?)
          `);
          stmt.run(
            'Parque Central y Biblioteca',
            'Estudio',
            'Espacio tranquilo con sombra, bancas y buena señal para estudiar.',
            19.7525,
            -88.7095
          );
          stmt.run(
            'Centro de Acopio Comunitario',
            'Acopio',
            'Recepción de cartón, plástico limpio y pilas en horario matutino.',
            19.7562,
            -88.7040
          );
          stmt.finalize();
        }
      });
    }
  });
});

module.exports = db;
