import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapContainer, TileLayer, Polyline, Marker, Popup, CircleMarker } from 'react-leaflet';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  CloudSun,
  Compass,
  Download,
  Footprints,
  Globe,
  Layers,
  Navigation,
  Play,
  ShieldAlert,
  Square
} from 'lucide-react';
import { trailAPI } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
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
  fetchRealTrailGeometryOSM,
  fetchRealtimeWeather,
  getGoogleEarthUrl
} from '../services/geoAPIs';
import './TrailMap.css';

const LAYER_ORDER = ['google_hybrid', 'esri_sat', 'topo', 'osm'];

const TrailMap = () => {
  const { id } = useParams();
  const { t } = useLanguage();
  const [trail, setTrail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mapLayer, setMapLayer] = useState('google_hybrid');
  const [userPos, setUserPos] = useState(null);
  const [gpsActive, setGpsActive] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [simIndex, setSimIndex] = useState(0);
  const [weather, setWeather] = useState(null);
  const [osrmRoute, setOsrmRoute] = useState(null);
  const [osmPaths, setOsmPaths] = useState([]);
  const [osmLoading, setOsmLoading] = useState(true);
  const [mapNotice, setMapNotice] = useState('');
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
    setLoading(true);
    setOsmPaths([]);
    setOsmLoading(true);
    setOsrmRoute(null);
    setMapNotice('');
    setSimulating(false);
    setSimIndex(0);
    if (simTimerRef.current) clearInterval(simTimerRef.current);
    try {
      const res = await trailAPI.getById(id);
      const t = res.data?.data || GOIAS_TRAILS[0];
      setTrail(t);
      const coords = t?.localizacao?.coordenadas?.coordinates;
      if (coords) {
        const lat = coords[1];
        const lng = coords[0];
        fetchRealtimeWeather(lat, lng).then((w) => setWeather(w)).catch(() => {});
        fetchRealTrailGeometryOSM(lat, lng, 1800)
          .then((paths) => setOsmPaths(paths || []))
          .catch(() => setOsmPaths([]))
          .finally(() => setOsmLoading(false));
      } else {
        setOsmLoading(false);
      }
    } catch {
      setTrail(GOIAS_TRAILS[0]);
      setOsmLoading(false);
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

  const center = useMemo(() => {
    const coords = trail?.localizacao?.coordenadas?.coordinates;
    if (coords && Number.isFinite(coords[1]) && Number.isFinite(coords[0])) {
      return [coords[1], coords[0]];
    }
    return [-15.8697, -48.7798];
  }, [trail]);

  // Safety-first: NEVER invent a straight diagonal fallback line across wilderness.
  // Only render dense verified trail tracks (>=10 pts) or real surveyed OpenStreetMap footpaths.
  const verifiedRoute = useMemo(() => {
    return Array.isArray(trail?.rota) && trail.rota.length >= 10 ? trail.rota : [];
  }, [trail]);

  const primaryOsmPath = useMemo(() => {
    if (!osmPaths.length) return null;
    const footpaths = osmPaths.filter((p) => p.highway !== 'track' && p.points?.length >= 2);
    const pool = footpaths.length > 0 ? footpaths : osmPaths;
    return [...pool].sort((a, b) => (b.points?.length || 0) - (a.points?.length || 0))[0] || null;
  }, [osmPaths]);

  const activeTrackPoints = useMemo(() => {
    if (verifiedRoute.length > 1) return verifiedRoute;
    if (primaryOsmPath?.points?.length > 1) return primaryOsmPath.points;
    if (osrmRoute?.coordinates?.length > 1) return osrmRoute.coordinates;
    return [];
  }, [verifiedRoute, primaryOsmPath, osrmRoute]);

  const handleTraceOSRM = async () => {
    setMapNotice('Calculando rota real a pé via OpenStreetMap / OSRM...');
    const loc = userPos ? { lat: userPos[0], lng: userPos[1] } : await detectUserLocationLive();
    setUserPos([loc.lat, loc.lng]);
    const route = await fetchFootRouteOSRM([loc.lat, loc.lng], center);
    if (route) {
      setOsrmRoute(route);
      setMapNotice('');
    } else {
      setMapNotice('Área rural sem via contínua no OSRM — use o ponto GPS verificado, Google Maps ou guia local.');
    }
  };

  const cycleLayer = () => {
    const idx = LAYER_ORDER.indexOf(mapLayer);
    setMapLayer(LAYER_ORDER[(idx + 1) % LAYER_ORDER.length]);
  };

  const toggleSimulation = async () => {
    if (simulating) {
      clearInterval(simTimerRef.current);
      setSimulating(false);
      return;
    }
    if (activeTrackPoints.length < 2) {
      await handleTraceOSRM();
      return;
    }
    setMapNotice('');
    setSimulating(true);
    setSimIndex(0);
    setUserPos(activeTrackPoints[0]);
    simTimerRef.current = setInterval(() => {
      setSimIndex((prev) => {
        const next = prev + 1;
        if (next >= activeTrackPoints.length) {
          clearInterval(simTimerRef.current);
          setSimulating(false);
          return activeTrackPoints.length - 1;
        }
        setUserPos(activeTrackPoints[next]);
        return next;
      });
    }, 900);
  };

  const handleDownloadGPX = () => {
    if (!trail) return;
    const pts = activeTrackPoints.length > 1 ? activeTrackPoints : [center];
    const xml = buildGPXXml(trail.nome, pts, trail.descricao);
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

  const activeLayer = MAP_LAYERS[mapLayer] || MAP_LAYERS.google_hybrid;
  const progressPct =
    activeTrackPoints.length > 1 ? Math.round((simIndex / (activeTrackPoints.length - 1)) * 100) : 0;
  let coveredKm = 0;
  for (let i = 1; i <= simIndex && i < activeTrackPoints.length; i++) {
    coveredKm += calculateHaversineKm(
      activeTrackPoints[i - 1][0],
      activeTrackPoints[i - 1][1],
      activeTrackPoints[i][0],
      activeTrackPoints[i][1]
    );
  }
  const hasRealVectorPaths = verifiedRoute.length > 1 || osmPaths.length > 0;

  return (
    <div className="trail-map-page">
      <div className="trail-map-hud">
        <div className="hud-left">
          <Link to={`/trilhas/${trail._id}`} className="btn btn-outline btn-sm hud-back-btn">
            <ArrowLeft size={15} /> {t('mapPage.details')}
          </Link>
          <div>
            <h1>{trail.nome}</h1>
            <small>
              {trail.localizacao?.municipio}, {trail.localizacao?.estado || 'GO'} • {trail.extensao_km} km • {trail.desnivel_metros}m
              {weather ? ` • ${weather.tempC}°C (${weather.conditionPt})` : ''}
            </small>
          </div>
        </div>

        <div className="hud-actions">
          <button type="button" className="btn btn-sm hud-btn-neutral" onClick={cycleLayer}>
            <Layers size={15} /> {activeLayer.shortLabel}
          </button>

          <button type="button" className="btn btn-sm hud-btn-neutral" onClick={handleTraceOSRM}>
            <Navigation size={15} /> {t('mapPage.osrmRoute')}
          </button>

          <button
            type="button"
            className={`btn btn-sm ${gpsActive ? 'btn-primary' : 'hud-btn-neutral'}`}
            onClick={toggleLiveGPS}
          >
            <Compass size={15} /> {gpsActive ? t('mapPage.gpsActive') : t('mapPage.enableGps')}
          </button>

          <button
            type="button"
            className={`btn btn-sm ${simulating ? 'btn-secondary' : 'btn-primary'}`}
            onClick={toggleSimulation}
          >
            {simulating ? <Square size={14} /> : <Play size={14} />}
            <span>{simulating ? t('mapPage.stopSim') : t('mapPage.simulate')}</span>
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
        <div
          className={`map-safety-banner ${
            osmLoading ? 'loading' : hasRealVectorPaths ? 'verified' : 'waypoint-only'
          }`}
          role="status"
        >
          {osmLoading ? (
            <>
              <Compass size={15} />
              <span>{t('mapPage.loadingOsm')}</span>
            </>
          ) : hasRealVectorPaths ? (
            <>
              <CheckCircle2 size={15} />
              <span>
                {t('mapPage.verifiedOsm', {
                  count: osmPaths.length,
                  lat: center[0].toFixed(5),
                  lng: center[1].toFixed(5)
                })}
              </span>
            </>
          ) : (
            <>
              <ShieldAlert size={15} />
              <span>
                {t('mapPage.waypointOnly', {
                  lat: center[0].toFixed(5),
                  lng: center[1].toFixed(5)
                })}
              </span>
            </>
          )}
        </div>

        <MapContainer key={trail._id} center={center} zoom={15} maxZoom={19} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            key={activeLayer.id}
            url={activeLayer.url}
            subdomains={activeLayer.subdomains || ['a', 'b', 'c']}
            attribution={activeLayer.attribution}
            maxNativeZoom={activeLayer.maxNativeZoom || 16}
            maxZoom={activeLayer.maxZoom || 19}
          />
          {activeLayer.labelsUrl && (
            <TileLayer url={activeLayer.labelsUrl} maxNativeZoom={16} maxZoom={19} zIndex={5} />
          )}
          <TileLayer
            url={WAYMARKED_HIKING_OVERLAY.url}
            opacity={0.82}
            maxNativeZoom={17}
            maxZoom={19}
            zIndex={6}
          />

          {/* Real OpenStreetMap surveyed footpaths & rural access tracks */}
          {osmPaths.map((p) => (
            <Polyline
              key={p.id}
              positions={p.points}
              color={p.highway === 'track' ? '#38bdf8' : '#10b981'}
              weight={p.highway === 'track' ? 3.2 : 4.5}
              opacity={p.highway === 'track' ? 0.84 : 0.94}
              dashArray={p.highway === 'track' ? '6 6' : undefined}
            >
              <Popup>
                <strong>{p.name}</strong>
                <br />
                Traçado real levantado no OpenStreetMap ({p.points.length} pontos GPS)
              </Popup>
            </Polyline>
          ))}

          {verifiedRoute.length > 1 && (
            <Polyline positions={verifiedRoute} color="#f59e0b" weight={5} opacity={0.95} />
          )}

          {osrmRoute?.coordinates && (
            <Polyline positions={osrmRoute.coordinates} color="#0ea5e9" weight={4} dashArray="8 6" />
          )}

          <Marker position={center}>
            <Popup>
              <strong>{trail.nome}</strong>
              <br />
              {trail.localizacao?.municipio}, {trail.localizacao?.estado || 'GO'}
              <br />
              <small>
                GPS verificado: {center[0].toFixed(5)}, {center[1].toFixed(5)}
              </small>
            </Popup>
          </Marker>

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
                <strong>Sua posição GPS</strong>
              </Popup>
            </CircleMarker>
          )}
        </MapContainer>

        {(simulating || mapNotice || userPos || osrmRoute || weather) && (
          <div className="map-telemetry-pill">
            {simulating ? (
              <>
                <Footprints size={15} />
                <span>
                  Progresso na trilha OSM: {progressPct}% • {coveredKm.toFixed(2)} km
                </span>
              </>
            ) : mapNotice ? (
              <>
                <ShieldAlert size={15} />
                <span>{mapNotice}</span>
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
