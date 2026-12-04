import React, { useCallback, useEffect, useState } from 'react';
import PuntoForm from './components/PuntoForm';
import MapaPuntos from './components/MapaPuntos';
import ListaPuntos from './components/ListaPuntos';

const API_URL = `${import.meta.env.VITE_API_URL}/puntos`;

export default function App() {
  const [puntos, setPuntos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [puntoEditar, setPuntoEditar] = useState(null);
  const [puntoEnfocado, setPuntoEnfocado] = useState(null);
  const [coordenadasSeleccionadas, setCoordenadasSeleccionadas] = useState(null);
  const [aviso, setAviso] = useState(null);

  const mostrarAviso = (texto, tipo = 'exito') => {
    setAviso({ texto, tipo });
    setTimeout(() => setAviso(null), 3500);
  };

  const obtenerPuntos = useCallback(async () => {
    try {
      setCargando(true);
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error('No se pudieron cargar los puntos');
      const data = await res.json();
      setPuntos(data);
    } catch (error) {
      mostrarAviso(error.message, 'error');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    obtenerPuntos();
  }, [obtenerPuntos]);

  const handleGuardarPunto = async (datosPunto) => {
    try {
      setGuardando(true);
      const esEdicion = Boolean(puntoEditar);
      const url = esEdicion ? `${API_URL}/${puntoEditar.id}` : API_URL;
      const metodo = esEdicion ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method: metodo,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datosPunto),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error al guardar el registro');
      }

      if (esEdicion) {
        setPuntos((prev) => prev.map((p) => (p.id === data.id ? data : p)));
        setPuntoEditar(null);
        mostrarAviso('Punto actualizado correctamente');
      } else {
        setPuntos((prev) => [data, ...prev]);
        mostrarAviso('Punto creado y guardado en base de datos');
      }

      setPuntoEnfocado(data);
      return true;
    } catch (error) {
      mostrarAviso(error.message, 'error');
      return false;
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminarPunto = async (id) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error al eliminar el registro');
      }

      setPuntos((prev) => prev.filter((p) => p.id !== id));
      if (puntoEditar?.id === id) {
        setPuntoEditar(null);
      }
      mostrarAviso('Punto eliminado de la base de datos');
    } catch (error) {
      mostrarAviso(error.message, 'error');
    }
  };

  const handleIniciarEdicion = (punto) => {
    setPuntoEditar(punto);
    setPuntoEnfocado(punto);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Plataforma de Registro y Ubicación
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Plataforma web para registrar, ubicar y administrar puntos de interés
            </p>
          </div>
          <span className="self-start sm:self-auto text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full">
            CRUD Conectado
          </span>
        </div>
      </header>

      {aviso && (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-4">
          <div
            className={`rounded-xl px-4 py-3 text-sm font-medium border ${
              aviso.tipo === 'error'
                ? 'bg-rose-50 text-rose-700 border-rose-200'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
            }`}
          >
            {aviso.texto}
          </div>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5">
            <PuntoForm
              puntoEditar={puntoEditar}
              coordenadasSeleccionadas={coordenadasSeleccionadas}
              onGuardar={handleGuardarPunto}
              onCancelarEdicion={() => setPuntoEditar(null)}
              guardando={guardando}
            />
          </div>

          <div className="lg:col-span-7">
            <MapaPuntos
              puntos={puntos}
              puntoEnfocado={puntoEnfocado}
              coordenadasSeleccionadas={coordenadasSeleccionadas}
              onSeleccionarCoordenadas={setCoordenadasSeleccionadas}
              onEditar={handleIniciarEdicion}
            />
          </div>
        </div>

        <ListaPuntos
          puntos={puntos}
          cargando={cargando}
          onEnfocar={(punto) => {
            setPuntoEnfocado(punto);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onEditar={handleIniciarEdicion}
          onEliminar={handleEliminarPunto}
        />
      </main>
    </div>
  );
}