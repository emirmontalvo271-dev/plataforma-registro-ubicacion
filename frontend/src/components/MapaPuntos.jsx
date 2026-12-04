
import React, { useEffect, useRef, useState } from 'react';
import {
  GoogleMap,
  useJsApiLoader,
  MarkerF,
  InfoWindowF,
} from '@react-google-maps/api';

const CENTRO_CHETUMAL = {
  lat: 18.5001,
  lng: -88.2961,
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

  // Geolocalización
  const [ubicacionUsuario, setUbicacionUsuario] = useState(null);
  const [estadoUbicacion, setEstadoUbicacion] = useState(
    'Buscando ubicación...'
  );

  // Origen y destino
  const [modoSeleccion, setModoSeleccion] = useState(null);
  const [origen, setOrigen] = useState(null);
  const [destino, setDestino] = useState(null);

  const solicitudInicialRef = useRef(false);

  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
  });

  // SOLICITAR GEOLOCALIZACIÓN
  const solicitarUbicacion = () => {
    if (!navigator.geolocation) {
      setUbicacionUsuario(null);
      setEstadoUbicacion(
        'Geolocalización no disponible. Mostrando Chetumal.'
      );

      mapa?.panTo(CENTRO_CHETUMAL);
      mapa?.setZoom(14);
      return;
    }

    setEstadoUbicacion('Detectando ubicación...');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const ubicacion = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        setUbicacionUsuario(ubicacion);

        mapa?.panTo(ubicacion);
        mapa?.setZoom(16);

        setEstadoUbicacion('Mostrando tu ubicación actual.');
      },
      () => {
        setUbicacionUsuario(null);

        mapa?.panTo(CENTRO_CHETUMAL);
        mapa?.setZoom(14);

        setEstadoUbicacion(
          'Sin permiso de ubicación. Mostrando Chetumal.'
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  };

  // SOLICITAR UBICACIÓN AL CARGAR EL MAPA
  useEffect(() => {
    if (!mapa || solicitudInicialRef.current) return;

    solicitudInicialRef.current = true;
    solicitarUbicacion();
  }, [mapa]);

  // CENTRAR EN UN PUNTO REGISTRADO
  useEffect(() => {
    if (mapa && puntoEnfocado) {
      mapa.panTo({
        lat: Number(puntoEnfocado.latitud),
        lng: Number(puntoEnfocado.longitud),
      });

      mapa.setZoom(16);
    }
  }, [puntoEnfocado, mapa]);

  // AJUSTAR EL MAPA PARA MOSTRAR ORIGEN Y DESTINO
  useEffect(() => {
    if (mapa && origen && destino) {
      const limites = new window.google.maps.LatLngBounds();

      limites.extend(origen);
      limites.extend(destino);

      mapa.fitBounds(limites, 80);
    }
  }, [origen, destino, mapa]);

  // SELECCIONAR COORDENADAS EN EL MAPA
  function manejarClicMapa(e) {
    if (!e.latLng) return;

    const coordenadas = {
      lat: e.latLng.lat(),
      lng: e.latLng.lng(),
    };

    if (modoSeleccion === 'origen') {
      setOrigen(coordenadas);
      setModoSeleccion(null);
      setEstadoUbicacion('Origen seleccionado correctamente.');
    } else if (modoSeleccion === 'destino') {
      setDestino(coordenadas);
      setModoSeleccion(null);
      setEstadoUbicacion('Destino seleccionado correctamente.');
    } else {
      onSeleccionarCoordenadas(coordenadas);
    }

    setPuntoActivo(null);
    setMostrarCoordenadas(false);
  }

  // LIMPIAR ORIGEN Y DESTINO
  function limpiarRuta() {
    setOrigen(null);
    setDestino(null);
    setModoSeleccion(null);

    mapa?.panTo(CENTRO_CHETUMAL);
    mapa?.setZoom(14);

    setEstadoUbicacion('Origen y destino reiniciados.');
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

      {/* ENCABEZADO */}
      <div className="px-4 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base sm:text-lg font-semibold text-slate-800">
            Mapa interactivo
          </h2>

          <p className="text-xs text-slate-500">
            Selecciona ubicaciones o haz clic para capturar coordenadas
          </p>
        </div>

        <span className="text-xs font-medium bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full">
          {puntos.length} {puntos.length === 1 ? 'punto' : 'puntos'}
        </span>
      </div>

      {/* CONTROLES DE ORIGEN Y DESTINO */}
      <div className="p-3 border-b border-slate-100 space-y-3">

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setModoSeleccion('origen');
              setEstadoUbicacion(
                'Haz clic en el mapa para seleccionar el origen.'
              );
            }}
            className={`flex-1 min-w-[120px] rounded-lg px-3 py-2 text-xs font-semibold transition ${
              modoSeleccion === 'origen'
                ? 'bg-green-700 text-white'
                : 'bg-green-50 text-green-700 hover:bg-green-100'
            }`}
          >
            📍 Seleccionar origen
          </button>

          <button
            type="button"
            onClick={() => {
              setModoSeleccion('destino');
              setEstadoUbicacion(
                'Haz clic en el mapa para seleccionar el destino.'
              );
            }}
            className={`flex-1 min-w-[120px] rounded-lg px-3 py-2 text-xs font-semibold transition ${
              modoSeleccion === 'destino'
                ? 'bg-red-700 text-white'
                : 'bg-red-50 text-red-700 hover:bg-red-100'
            }`}
          >
            📌 Seleccionar destino
          </button>

          <button
            type="button"
            onClick={limpiarRuta}
            className="rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 px-3 py-2 text-xs font-semibold"
          >
            Limpiar
          </button>
        </div>

        {modoSeleccion && (
          <p className="text-xs font-medium text-indigo-700 bg-indigo-50 p-2 rounded-lg">
            Haz clic en el mapa para marcar el {modoSeleccion}.
          </p>
        )}

        {/* INFORMACIÓN DE LOS DOS PUNTOS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">

          <div className="bg-green-50 text-green-800 rounded-lg p-2">
            <strong>Origen:</strong>
            <p>
              {origen
                ? `${origen.lat.toFixed(5)}, ${origen.lng.toFixed(5)}`
                : 'Sin seleccionar'}
            </p>
          </div>

          <div className="bg-red-50 text-red-800 rounded-lg p-2">
            <strong>Destino:</strong>
            <p>
              {destino
                ? `${destino.lat.toFixed(5)}, ${destino.lng.toFixed(5)}`
                : 'Sin seleccionar'}
            </p>
          </div>

        </div>
      </div>

      {/* MAPA */}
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
          <>

            <button
              type="button"
              onClick={solicitarUbicacion}
              className="absolute top-3 left-3 z-10 bg-white text-slate-700 shadow-md rounded-lg px-3 py-2 text-xs font-semibold hover:bg-slate-100"
            >
              Mi ubicación
            </button>

            <GoogleMap
              mapContainerStyle={estiloMapa}
              center={CENTRO_CHETUMAL}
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

              {/* UBICACIÓN ACTUAL DEL USUARIO */}
              {ubicacionUsuario && (
                <MarkerF
                  position={ubicacionUsuario}
                  title="Mi ubicación actual"
                  icon={{
                    path: window.google.maps.SymbolPath.CIRCLE,
                    scale: 9,
                    fillColor: '#2563EB',
                    fillOpacity: 1,
                    strokeColor: '#FFFFFF',
                    strokeWeight: 3,
                  }}
                />
              )}

              {/* MARCADOR DE ORIGEN */}
              {origen && (
                <MarkerF
                  position={origen}
                  title="Origen"
                  label={{
                    text: 'O',
                    color: '#FFFFFF',
                    fontWeight: 'bold',
                  }}
                  icon={{
                    path: window.google.maps.SymbolPath.CIRCLE,
                    scale: 12,
                    fillColor: '#16A34A',
                    fillOpacity: 1,
                    strokeColor: '#FFFFFF',
                    strokeWeight: 2,
                  }}
                />
              )}

              {/* MARCADOR DE DESTINO */}
              {destino && (
                <MarkerF
                  position={destino}
                  title="Destino"
                  label={{
                    text: 'D',
                    color: '#FFFFFF',
                    fontWeight: 'bold',
                  }}
                  icon={{
                    path: window.google.maps.SymbolPath.CIRCLE,
                    scale: 12,
                    fillColor: '#DC2626',
                    fillOpacity: 1,
                    strokeColor: '#FFFFFF',
                    strokeWeight: 2,
                  }}
                />
              )}

              {/* COORDENADAS SELECCIONADAS */}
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

              {/* PUNTOS REGISTRADOS */}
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

            {/* ESTADO DE GEOLOCALIZACIÓN */}
            <div className="absolute bottom-2 left-2 z-10 bg-white/95 rounded-lg px-2 py-1 shadow text-[10px] text-slate-600 max-w-[85%]">
              {estadoUbicacion}
            </div>

          </>
        )}
      </div>
    </div>
  );
}
