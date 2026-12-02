import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapContainer, TileLayer, Polyline, Marker, Popup, CircleMarker } from 'react-leaflet';
import {
  AlertTriangle,
  ArrowLeft,
  CloudSun,
  Compass,
  Download,
  Footprints,
  Globe,
  Layers,
  Navigation,
  Play,
  Square
} from 'lucide-react';
import { trailAPI } from '../services/api';
import {
  GOIAS_TRAILS,
  buildGPXXml,
  calculateHaversineKm,
  triggerGPXDownload
} from '../data/goiasTrailsData';
import {
  MAP_LAYERS,
  WAYMARKED_HIKING_OVERLAY,
  detectUserLocationLive,
  fetchFootRouteOSRM,
  fetchRealtimeWeather,
  getGoogleEarthUrl
} from '../services/geoAPIs';
import './TrailMap.css';

const LAYER_ORDER = ['google_hybrid', 'esri_sat', 'topo', 'osm'];

const TrailMap = () => {
  const { id } = useParams();
  const [trail, setTrail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mapLayer, setMapLayer] = useState('google_hybrid');
  const [userPos, setUserPos] = useState(null);
  const [gpsActive, setGpsActive] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [simIndex, setSimIndex] = useState(0);
  const [weather, setWeather] = useState(null);
  const [osrmRoute, setOsrmRoute] = useState(null);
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
      const t = res.data?.data || GOIAS_TRAILS[0];
      setTrail(t);
      const coords = t?.localizacao?.coordenadas?.coordinates;
      if (coords) {
        fetchRealtimeWeather(coords[1], coords[0]).then((w) => setWeather(w)).catch(() => {});
      }
    } catch {
      setTrail(GOIAS_TRAILS[0]);
    } finally {
      setLoading(false);
    }
  };

  const toggleLiveGPS = async () => {
    if (gpsActive) {
      if (watchRef.current) navigator.geolocation?.clearWatch(watchRef.current);
      setGpsActive(false);
      return;
    }
    const loc = await detectUserLocationLive();
    setUserPos([loc.lat, loc.lng]);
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

  const handleTraceOSRM = async () => {
    const loc = userPos ? { lat: userPos[0], lng: userPos[1] } : await detectUserLocationLive();
    setUserPos([loc.lat, loc.lng]);
    const route = await fetchFootRouteOSRM([loc.lat, loc.lng], routePoints[0]);
    if (route) setOsrmRoute(route);
  };

  const cycleLayer = () => {
    const idx = LAYER_ORDER.indexOf(mapLayer);
    setMapLayer(LAYER_ORDER[(idx + 1) % LAYER_ORDER.length]);
  };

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
  const activeLayer = MAP_LAYERS[mapLayer] || MAP_LAYERS.google_hybrid;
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
            <ArrowLeft size={15} /> Detalhes
          </Link>
          <div>
            <h1>{trail.nome}</h1>
            <small>
              {trail.localizacao?.municipio}, {trail.localizacao?.estado || 'GO'} • {trail.extensao_km} km • {trail.desnivel_metros}m desnível
              {weather ? ` • ${weather.tempC}°C (${weather.conditionPt})` : ''}
            </small>
          </div>
        </div>

        <div className="hud-actions">
          <button type="button" className="btn btn-sm hud-btn-neutral" onClick={cycleLayer}>
            <Layers size={15} /> {activeLayer.shortLabel}
          </button>

          <button type="button" className="btn btn-sm hud-btn-neutral" onClick={handleTraceOSRM}>
            <Navigation size={15} /> Rota OSRM
          </button>

          <button
            type="button"
            className={`btn btn-sm ${gpsActive ? 'btn-primary' : 'hud-btn-neutral'}`}
            onClick={toggleLiveGPS}
          >
            <Compass size={15} /> {gpsActive ? 'GPS Ativo' : 'Ativar GPS'}
          </button>

          <button
            type="button"
            className={`btn btn-sm ${simulating ? 'btn-secondary' : 'btn-primary'}`}
            onClick={toggleSimulation}
          >
            {simulating ? <Square size={14} /> : <Play size={14} />}
            <span>{simulating ? 'Parar Demo' : 'Simular Caminhada'}</span>
          </button>

          <a
            href={getGoogleEarthUrl(center[0], center[1])}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm hud-btn-neutral"
          >
            <Globe size={15} /> Earth 3D
          </a>

          <button type="button" className="btn btn-sm hud-btn-neutral" onClick={handleDownloadGPX}>
            <Download size={15} /> GPX
          </button>

          <Link to="/emergencia" className="btn btn-danger btn-sm">
            <AlertTriangle size={15} /> SOS
          </Link>
        </div>
      </div>

      <div className="trail-map-canvas">
        <MapContainer key={trail._id} center={center} zoom={14} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            key={activeLayer.id}
            url={activeLayer.url}
            subdomains={activeLayer.subdomains || ['a', 'b', 'c']}
            attribution={activeLayer.attribution}
            maxZoom={activeLayer.maxZoom || 19}
          />
          {activeLayer.labelsUrl && <TileLayer url={activeLayer.labelsUrl} zIndex={5} />}
          <TileLayer url={WAYMARKED_HIKING_OVERLAY.url} opacity={0.7} zIndex={6} />

          <Polyline positions={routePoints} color="#f59e0b" weight={5} opacity={0.95} />

          {osrmRoute?.coordinates && (
            <Polyline positions={osrmRoute.coordinates} color="#0ea5e9" weight={4} dashArray="8 6" />
          )}

          <Marker position={routePoints[0]}>
            <Popup>
              <strong>Início: {trail.nome}</strong>
              <br />
              {trail.localizacao?.municipio}, {trail.localizacao?.estado || 'GO'}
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
            <CircleMarker key={idx} center={[wp.lat, wp.lng]} radius={7} color="#0284c7" fillOpacity={0.9}>
              <Popup>
                <strong>{wp.nome}</strong>
                <br />
                {wp.descricao}
              </Popup>
            </CircleMarker>
          ))}

          {userPos && (
            <CircleMarker center={userPos} radius={10} color="#065f46" fillColor="#10b981" fillOpacity={1}>
              <Popup>
                <strong>Sua posição</strong>
              </Popup>
            </CircleMarker>
          )}
        </MapContainer>

        {(simulating || userPos || osrmRoute || weather) && (
          <div className="map-telemetry-pill">
            {simulating ? (
              <>
                <Footprints size={15} />
                <span>
                  Progresso: {progressPct}% • Percorrido: {coveredKm.toFixed(2)} km
                </span>
              </>
            ) : osrmRoute ? (
              <>
                <Navigation size={15} />
                <span>
                  Acesso a pé OSRM: {osrmRoute.distanceKm} km (~{osrmRoute.durationMin} min)
                </span>
              </>
            ) : weather ? (
              <>
                <CloudSun size={15} />
                <span>
                  {weather.tempC}°C • {weather.humidity}% UR • {activeLayer.shortLabel}
                </span>
              </>
            ) : (
              <>
                <Footprints size={15} />
                <span>GPS conectado • {activeLayer.shortLabel}</span>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TrailMap;
