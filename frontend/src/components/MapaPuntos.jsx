
import React, { useEffect, useState } from 'react';
import {
  GoogleMap,
  useJsApiLoader,
  MarkerF,
  InfoWindowF,
} from '@react-google-maps/api';

const centroInicial = {
  lat: 19.7525,
  lng: -88.7095,
};

const estiloMapa = {
  width: '100%',
  height: '100%',
};

export default function MapaPuntos({
  puntos,
  puntoEnfocado,
  coordenadasSeleccionadas,
  onSeleccionarCoordenadas,
  onEditar,
}) {
  const [mapa, setMapa] = useState(null);
  const [puntoActivo, setPuntoActivo] = useState(null);
  const [mostrarCoordenadas, setMostrarCoordenadas] = useState(false);

  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
  });

  useEffect(() => {
    if (mapa && puntoEnfocado) {
      mapa.panTo({
        lat: Number(puntoEnfocado.latitud),
        lng: Number(puntoEnfocado.longitud),
      });

      mapa.setZoom(16);
    }
  }, [puntoEnfocado, mapa]);

  function manejarClicMapa(e) {
    if (!e.latLng) return;

    onSeleccionarCoordenadas({
      lat: e.latLng.lat(),
      lng: e.latLng.lng(),
    });

    setPuntoActivo(null);
    setMostrarCoordenadas(false);
  }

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
        {loadError ? (
          <div className="h-full flex items-center justify-center text-red-500">
            Error al cargar Google Maps
          </div>
        ) : !isLoaded ? (
          <div className="h-full flex items-center justify-center text-slate-500">
            Cargando Google Maps...
          </div>
        ) : (
          <GoogleMap
            mapContainerStyle={estiloMapa}
            center={centroInicial}
            zoom={14}
            onLoad={(map) => setMapa(map)}
            onUnmount={() => setMapa(null)}
            onClick={manejarClicMapa}
            options={{
              zoomControl: true,
              streetViewControl: true,
              mapTypeControl: true,
              fullscreenControl: true,
              scrollwheel: true,
              gestureHandling: 'greedy',
              clickableIcons: false,
            }}
          >
            {coordenadasSeleccionadas && (
              <MarkerF
                position={{
                  lat: Number(coordenadasSeleccionadas.lat),
                  lng: Number(coordenadasSeleccionadas.lng),
                }}
                onClick={() => {
                  setPuntoActivo(null);
                  setMostrarCoordenadas(true);
                }}
              >
                {mostrarCoordenadas && (
                  <InfoWindowF
                    onCloseClick={() => setMostrarCoordenadas(false)}
                  >
                    <div className="text-xs">
                      <strong>Coordenada elegida</strong>

                      <div>
                        Lat: {Number(coordenadasSeleccionadas.lat).toFixed(5)}
                      </div>

                      <div>
                        Lng: {Number(coordenadasSeleccionadas.lng).toFixed(5)}
                      </div>
                    </div>
                  </InfoWindowF>
                )}
              </MarkerF>
            )}

            {puntos.map((punto) => (
              <MarkerF
                key={punto.id}
                position={{
                  lat: Number(punto.latitud),
                  lng: Number(punto.longitud),
                }}
                title={punto.nombre}
                onClick={() => {
                  setMostrarCoordenadas(false);
                  setPuntoActivo(punto.id);
                }}
              >
                {puntoActivo === punto.id && (
                  <InfoWindowF
                    onCloseClick={() => setPuntoActivo(null)}
                  >
                    <div className="space-y-1 max-w-[200px]">
                      <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded bg-indigo-100 text-indigo-700">
                        {punto.categoria}
                      </span>

                      <h3 className="font-bold text-sm text-slate-900">
                        {punto.nombre}
                      </h3>

                      <p className="text-xs text-slate-600">
                        {punto.descripcion}
                      </p>

                      <button
                        type="button"
                        onClick={() => onEditar(punto)}
                        className="mt-1 text-xs font-medium text-indigo-600 hover:underline cursor-pointer"
                      >
                        Editar punto
                      </button>
                    </div>
                  </InfoWindowF>
                )}
              </MarkerF>
            ))}
          </GoogleMap>
        )}
      </div>
    </div>
  );
}
