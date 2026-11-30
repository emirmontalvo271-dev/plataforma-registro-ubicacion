import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';

function ManejadorClicMapa({ onSeleccionarCoordenadas }) {
  useMapEvents({
    click(e) {
      onSeleccionarCoordenadas({
        lat: e.latlng.lat,
        lng: e.latlng.lng,
      });
    },
  });
  return null;
}

function CentrarMapa({ puntoEnfocado }) {
  const map = useMap();

  useEffect(() => {
    if (puntoEnfocado) {
      map.flyTo([puntoEnfocado.latitud, puntoEnfocado.longitud], 16, {
        duration: 0.8,
      });
    }
  }, [puntoEnfocado, map]);

  return null;
}

export default function MapaPuntos({
  puntos,
  puntoEnfocado,
  coordenadasSeleccionadas,
  onSeleccionarCoordenadas,
  onEditar,
}) {
  const centroInicial = [19.7525, -88.7095];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base sm:text-lg font-semibold text-slate-800">
            Mapa interactivo
          </h2>
          <p className="text-xs text-slate-500">
            Toca o haz clic en cualquier zona para capturar sus coordenadas
          </p>
        </div>
        <span className="text-xs font-medium bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full">
          {puntos.length} {puntos.length === 1 ? 'punto' : 'puntos'}
        </span>
      </div>

      <div className="h-[320px] sm:h-[400px] lg:h-[460px] w-full relative z-0">
        <MapContainer
          center={centroInicial}
          zoom={14}
          scrollWheelZoom={true}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <ManejadorClicMapa onSeleccionarCoordenadas={onSeleccionarCoordenadas} />
          <CentrarMapa puntoEnfocado={puntoEnfocado} />

          {coordenadasSeleccionadas && (
            <Marker position={[coordenadasSeleccionadas.lat, coordenadasSeleccionadas.lng]}>
              <Popup>
                <div className="text-xs">
                  <strong>Coordenada elegida</strong>
                  <div>Lat: {Number(coordenadasSeleccionadas.lat).toFixed(5)}</div>
                  <div>Lng: {Number(coordenadasSeleccionadas.lng).toFixed(5)}</div>
                </div>
              </Popup>
            </Marker>
          )}

          {puntos.map((punto) => (
            <Marker key={punto.id} position={[punto.latitud, punto.longitud]}>
              <Popup>
                <div className="space-y-1 max-w-[200px]">
                  <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded bg-indigo-100 text-indigo-700">
                    {punto.categoria}
                  </span>
                  <h3 className="font-bold text-sm text-slate-900">{punto.nombre}</h3>
                  <p className="text-xs text-slate-600">{punto.descripcion}</p>
                  <button
                    type="button"
                    onClick={() => onEditar(punto)}
                    className="mt-1 text-xs font-medium text-indigo-600 hover:underline cursor-pointer"
                  >
                    Editar punto
                  </button>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}