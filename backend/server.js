
require('dotenv').config({
  path: require('path').join(__dirname, '.env')
});

const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ ok: true, mensaje: 'API funcionando correctamente' });
});

app.get('/api/puntos', (req, res) => {
  db.all('SELECT * FROM puntos ORDER BY id DESC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Error al consultar los puntos' });
    }
    res.json(rows);
  });
});

app.post('/api/puntos', (req, res) => {
  const { nombre, categoria, descripcion, latitud, longitud } = req.body;

  if (!nombre || !categoria || !descripcion || latitud === undefined || longitud === undefined) {
    return res.status(400).json({ error: 'Todos los campos son obligatorios' });
  }

  const lat = Number(latitud);
  const lng = Number(longitud);

  if (Number.isNaN(lat) || Number.isNaN(lng)) {
    return res.status(400).json({ error: 'Latitud y longitud deben ser números válidos' });
  }

  const sql = `
    INSERT INTO puntos (nombre, categoria, descripcion, latitud, longitud)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.run(sql, [nombre.trim(), categoria.trim(), descripcion.trim(), lat, lng], function (err) {
    if (err) {
      return res.status(500).json({ error: 'Error al guardar el punto' });
    }

    db.get('SELECT * FROM puntos WHERE id = ?', [this.lastID], (getErr, nuevoPunto) => {
      if (getErr) {
        return res.status(500).json({ error: 'Punto creado, pero no se pudo recuperar' });
      }
      res.status(201).json(nuevoPunto);
    });
  });
});

app.put('/api/puntos/:id', (req, res) => {
  const { id } = req.params;
  const { nombre, categoria, descripcion, latitud, longitud } = req.body;

  if (!nombre || !categoria || !descripcion || latitud === undefined || longitud === undefined) {
    return res.status(400).json({ error: 'Todos los campos son obligatorios' });
  }

  const lat = Number(latitud);
  const lng = Number(longitud);

  if (Number.isNaN(lat) || Number.isNaN(lng)) {
    return res.status(400).json({ error: 'Latitud y longitud deben ser números válidos' });
  }

  const sql = `
    UPDATE puntos
    SET nombre = ?, categoria = ?, descripcion = ?, latitud = ?, longitud = ?
    WHERE id = ?
  `;

  db.run(sql, [nombre.trim(), categoria.trim(), descripcion.trim(), lat, lng, id], function (err) {
    if (err) {
      return res.status(500).json({ error: 'Error al actualizar el punto' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Punto no encontrado' });
    }

    db.get('SELECT * FROM puntos WHERE id = ?', [id], (getErr, puntoActualizado) => {
      if (getErr) {
        return res.status(500).json({ error: 'Actualizado, pero no se pudo recuperar' });
      }
      res.json(puntoActualizado);
    });
  });
});

app.delete('/api/puntos/:id', (req, res) => {
  const { id } = req.params;

  db.run('DELETE FROM puntos WHERE id = ?', [id], function (err) {
    if (err) {
      return res.status(500).json({ error: 'Error al eliminar el punto' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Punto no encontrado' });
    }
    res.json({ mensaje: 'Punto eliminado correctamente', id: Number(id) });
  });
});

app.listen(PORT, () => {
  console.log(`Servidor Express corriendo en http://localhost:${PORT}`);
});
