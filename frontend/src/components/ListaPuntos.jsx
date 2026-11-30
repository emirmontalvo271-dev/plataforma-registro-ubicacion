import React from 'react';

export default function ListaPuntos({
  puntos,
  cargando,
  onEnfocar,
  onEditar,
  onEliminar,
}) {
  if (cargando) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center text-sm text-slate-500">
        Cargando registros desde la base de datos...
      </div>
    );
  }

  if (puntos.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center text-sm text-slate-500">
        Aún no hay puntos registrados. Usa el formulario para agregar el primero.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-800">
          Puntos registrados ({puntos.length})
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {puntos.map((punto) => (
          <article
            key={punto.id}
            className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col justify-between gap-3"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">
                  {punto.categoria}
                </span>
                <span className="text-[11px] text-slate-400">
                  #{punto.id}
                </span>
              </div>

              <h3 className="text-base font-semibold text-slate-900">
                {punto.nombre}
              </h3>

              <p className="text-sm text-slate-600">
                {punto.descripcion}
              </p>

              <p className="text-xs text-slate-400">
                {Number(punto.latitud).toFixed(4)}, {Number(punto.longitud).toFixed(4)}
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onEnfocar(punto)}
                className="flex-1 text-xs font-medium py-1.5 px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer"
              >
                Ver en mapa
              </button>
              <button
                type="button"
                onClick={() => onEditar(punto)}
                className="text-xs font-medium py-1.5 px-2.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 transition cursor-pointer"
              >
                Editar
              </button>
              <button
                type="button"
                onClick={() => onEliminar(punto.id)}
                className="text-xs font-medium py-1.5 px-2.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 transition cursor-pointer"
              >
                Eliminar
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}