import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapContainer, TileLayer, Polyline, Marker, Popup, CircleMarker } from 'react-leaflet';
import {
  FaArrowLeft,
  FaCompass,
  FaDownload,
  FaExclamationTriangle,
  FaLayerGroup,
  FaPlay,
  FaStop,
  FaWalking
} from 'react-icons/fa';
import { trailAPI } from '../services/api';
import {
  GOIAS_TRAILS,
  buildGPXXml,
  calculateHaversineKm,
  triggerGPXDownload
} from '../data/goiasTrailsData';
import './TrailMap.css';

const TrailMap = () => {
  const { id } = useParams();
  const [trail, setTrail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mapLayer, setMapLayer] = useState('topo');
  const [userPos, setUserPos] = useState(null);
  const [gpsActive, setGpsActive] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [simIndex, setSimIndex] = useState(0);
  const watchRef = useRef(null);
  const simTimerRef = useRef(null);

  useEffect(() => {
    loadTrail();
    return () => {
      if (watchRef.current) navigator.geolocation?.clearWatch(watchRef.current);
      if (simTimerRef.current) clearInterval(simTimerRef.current);
    };
  }, [id]);

  const loadTrail = async () => {
    try {
      const res = await trailAPI.getById(id);
      setTrail(res.data?.data || GOIAS_TRAILS[0]);
    } catch {
      setTrail(GOIAS_TRAILS[0]);
    } finally {
      setLoading(false);
    }
  };

  const toggleLiveGPS = () => {
    if (gpsActive) {
      if (watchRef.current) navigator.geolocation?.clearWatch(watchRef.current);
      setGpsActive(false);
      return;
    }
    if (!navigator.geolocation) return;
    setGpsActive(true);
    watchRef.current = navigator.geolocation.watchPosition(
      (pos) => setUserPos([pos.coords.latitude, pos.coords.longitude]),
      () => setGpsActive(false),
      { enableHighAccuracy: true, timeout: 5000 }
    );
  };

  const routePoints =
    trail?.rota && trail.rota.length > 1
      ? trail.rota
      : trail?.localizacao?.coordenadas?.coordinates
      ? [
          [trail.localizacao.coordenadas.coordinates[1], trail.localizacao.coordenadas.coordinates[0]],
          [trail.localizacao.coordenadas.coordinates[1] - 0.015, trail.localizacao.coordenadas.coordinates[0] - 0.015]
        ]
      : [[-14.1318, -47.5186]];

  const toggleSimulation = () => {
    if (simulating) {
      clearInterval(simTimerRef.current);
      setSimulating(false);
      return;
    }
    setSimulating(true);
    setSimIndex(0);
    setUserPos(routePoints[0]);
    simTimerRef.current = setInterval(() => {
      setSimIndex((prev) => {
        const next = prev + 1;
        if (next >= routePoints.length) {
          clearInterval(simTimerRef.current);
          setSimulating(false);
          return routePoints.length - 1;
        }
        setUserPos(routePoints[next]);
        return next;
      });
    }, 1100);
  };

  const handleDownloadGPX = () => {
    if (!trail) return;
    const xml = buildGPXXml(trail.nome, routePoints, trail.descricao);
    triggerGPXDownload(trail.nome, xml);
  };

  if (loading || !trail) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p className="loading-text">Carregando mapa da trilha...</p>
      </div>
    );
  }

  const center = routePoints[0];
  const progressPct = routePoints.length > 1 ? Math.round((simIndex / (routePoints.length - 1)) * 100) : 0;
  let coveredKm = 0;
  for (let i = 1; i <= simIndex && i < routePoints.length; i++) {
    coveredKm += calculateHaversineKm(routePoints[i - 1][0], routePoints[i - 1][1], routePoints[i][0], routePoints[i][1]);
  }

  return (
    <div className="trail-map-page">
      <div className="trail-map-hud">
        <div className="hud-left">
          <Link to={`/trilhas/${trail._id}`} className="btn btn-outline btn-sm hud-back-btn">
            <FaArrowLeft /> Detalhes
          </Link>
          <div>
            <h1>{trail.nome}</h1>
            <small>
              {trail.localizacao?.municipio} • {trail.extensao_km} km • {trail.desnivel_metros}m desnível
            </small>
          </div>
        </div>

        <div className="hud-actions">
          <button
            className="btn btn-sm hud-btn-neutral"
            onClick={() => setMapLayer(mapLayer === 'topo' ? 'osm' : 'topo')}
          >
            <FaLayerGroup /> {mapLayer === 'topo' ? 'OpenTopoMap' : 'Mapa Padrão'}
          </button>

          <button
            className={`btn btn-sm ${gpsActive ? 'btn-primary' : 'hud-btn-neutral'}`}
            onClick={toggleLiveGPS}
          >
            <FaCompass /> {gpsActive ? 'GPS Ativo' : 'Ativar GPS'}
          </button>

          <button
            className={`btn btn-sm ${simulating ? 'btn-secondary' : 'btn-primary'}`}
            onClick={toggleSimulation}
          >
            {simulating ? <FaStop /> : <FaPlay />} {simulating ? 'Parar Demo' : 'Simular Caminhada'}
          </button>

          <button className="btn btn-sm hud-btn-neutral" onClick={handleDownloadGPX}>
            <FaDownload /> GPX
          </button>

          <Link to="/emergencia" className="btn btn-danger btn-sm">
            <FaExclamationTriangle /> SOS
          </Link>
        </div>
      </div>

      <div className="trail-map-canvas">
        <MapContainer center={center} zoom={13} style={{ height: '100%', width: '100%' }}>
          {mapLayer === 'topo' ? (
            <TileLayer
              url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"
              attribution="&copy; OpenStreetMap &copy; OpenTopoMap"
            />
          ) : (
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution="&copy; OpenStreetMap contributors"
            />
          )}

          <Polyline positions={routePoints} color="#E65100" weight={5} opacity={0.9} />

          <Marker position={routePoints[0]}>
            <Popup>
              <strong>Início: {trail.nome}</strong>
              <br />
              {trail.localizacao?.municipio}
            </Popup>
          </Marker>

          {routePoints.length > 1 && (
            <Marker position={routePoints[routePoints.length - 1]}>
              <Popup>
                <strong>Ponto Final / Mirante</strong>
                <br />
                Extensão total: {trail.extensao_km} km
              </Popup>
            </Marker>
          )}

          {(trail.waypoints || []).map((wp, idx) => (
            <CircleMarker key={idx} center={[wp.lat, wp.lng]} radius={7} color="#0277BD" fillOpacity={0.9}>
              <Popup>
                <strong>{wp.nome}</strong>
                <br />
                {wp.descricao}
              </Popup>
            </CircleMarker>
          ))}

          {userPos && (
            <CircleMarker center={userPos} radius={10} color="#2E7D32" fillColor="#4CAF50" fillOpacity={1}>
              <Popup>
                <strong>Sua posição</strong>
              </Popup>
            </CircleMarker>
          )}
        </MapContainer>

        {(simulating || userPos) && (
          <div className="map-telemetry-pill">
            <FaWalking />
            <span>Progresso: {simulating ? `${progressPct}%` : 'GPS conectado'}</span>
            {simulating && <span> • Percorrido: {coveredKm.toFixed(2)} km</span>}
          </div>
        )}
      </div>
    </div>
  );
};

export default TrailMap;
