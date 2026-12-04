
import React, { useEffect, useState } from 'react';

const estadoInicial = {
  nombre: '',
  categoria: 'Estudio',
  descripcion: '',
  latitud: '18.5001',
  longitud: '-88.2961',
};

export default function PuntoForm({
  puntoEditar,
  coordenadasSeleccionadas,
  onGuardar,
  onCancelarEdicion,
  guardando,
}) {
  const [form, setForm] = useState(estadoInicial);

  // CARGAR DATOS PARA EDITAR
  useEffect(() => {
    if (puntoEditar) {
      setForm({
        nombre: puntoEditar.nombre || '',
        categoria: puntoEditar.categoria || 'Estudio',
        descripcion: puntoEditar.descripcion || '',
        latitud: String(puntoEditar.latitud ?? ''),
        longitud: String(puntoEditar.longitud ?? ''),
      });
    } else {
      setForm(estadoInicial);
    }
  }, [puntoEditar]);

  // ACTUALIZAR COORDENADAS DESDE EL MAPA
  useEffect(() => {
    if (coordenadasSeleccionadas) {
      setForm((prev) => ({
        ...prev,
        latitud: Number(coordenadasSeleccionadas.lat).toFixed(6),
        longitud: Number(coordenadasSeleccionadas.lng).toFixed(6),
      }));
    }
  }, [coordenadasSeleccionadas]);

  // MANEJAR CAMBIOS
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // GUARDAR PUNTO
  const handleSubmit = async (e) => {
    e.preventDefault();

    const ok = await onGuardar({
      nombre: form.nombre,
      categoria: form.categoria,
      descripcion: form.descripcion,
      latitud: Number(form.latitud),
      longitud: Number(form.longitud),
    });

    if (ok && !puntoEditar) {
      setForm((prev) => ({
        ...estadoInicial,
        latitud: prev.latitud,
        longitud: prev.longitud,
      }));
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-4"
    >
      {/* ENCABEZADO */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">
            {puntoEditar ? 'Editar punto' : 'Registrar nuevo punto'}
          </h2>

          <p className="text-xs text-slate-500">
            Selecciona una ubicación en el mapa para llenar las coordenadas automáticamente.
          </p>
        </div>

        {puntoEditar && (
          <button
            type="button"
            onClick={onCancelarEdicion}
            className="text-xs font-medium text-slate-600 hover:text-slate-900 px-2.5 py-1.5 rounded-lg bg-slate-100 cursor-pointer"
          >
            Cancelar
          </button>
        )}
      </div>

      {/* NOMBRE DEL LUGAR */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Nombre del lugar
        </label>

        <input
          type="text"
          name="nombre"
          required
          value={form.nombre}
          onChange={handleChange}
          placeholder="Ej. Cafetería Central"
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      {/* CATEGORÍA */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Categoría
        </label>

        <select
          name="categoria"
          value={form.categoria}
          onChange={handleChange}
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="Estudio">Estudio</option>
          <option value="Acopio">Acopio</option>
          <option value="Salud">Salud</option>
          <option value="Comercio">Comercio</option>
          <option value="Reporte">Reporte</option>
        </select>
      </div>

      {/* LATITUD Y LONGITUD */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Latitud
          </label>

          <input
            type="number"
            step="any"
            name="latitud"
            required
            value={form.latitud}
            onChange={handleChange}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Longitud
          </label>

          <input
            type="number"
            step="any"
            name="longitud"
            required
            value={form.longitud}
            onChange={handleChange}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* DESCRIPCIÓN */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Descripción
        </label>

        <textarea
          name="descripcion"
          rows="3"
          required
          value={form.descripcion}
          onChange={handleChange}
          placeholder="Describe brevemente el punto, horarios o referencias..."
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      {/* BOTÓN */}
      <button
        type="submit"
        disabled={guardando}
        className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-medium py-2.5 px-4 text-sm transition cursor-pointer"
      >
        {guardando
          ? 'Guardando...'
          : puntoEditar
          ? 'Guardar cambios'
          : 'Agregar punto'}
      </button>
    </form>
  );
}
