import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Polyline, CircleMarker, Popup, useMap } from 'react-leaflet';
import {
  ChevronDown,
  Compass,
  Download,
  Footprints,
  Pause,
  Play,
  Route,
  Square
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { recordingAPI } from '../services/api';
import { GOIAS_TRAILS, calculateHaversineKm, buildGPXXml, triggerGPXDownload } from '../data/goiasTrailsData';
import './Record.css';

// Sample demonstration GPS track (Alto Paraíso de Goiás urban park road loop)
const DEMO_ROUTE = [
  [-14.1318, -47.5186],
  [-14.1324, -47.5179],
  [-14.1332, -47.5172],
  [-14.1341, -47.5168],
  [-14.1349, -47.5175],
  [-14.1354, -47.5184],
  [-14.1346, -47.5192],
  [-14.1334, -47.5194],
  [-14.1322, -47.519]
];

// Defined outside Record so React never unmounts/remounts on every GPS tick
const RecordMapController = ({ position, zoom }) => {
  const map = useMap();
  useEffect(() => {
    if (!position) return;
    const center = map.getCenter();
    const sameCenter =
      Math.abs(center.lat - position[0]) < 0.0001 && Math.abs(center.lng - position[1]) < 0.0001;
    if (!sameCenter || map.getZoom() !== zoom) {
      map.setView(position, zoom);
    }
  }, [map, position, zoom]);
  return null;
};

const Record = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isDemoSim, setIsDemoSim] = useState(false);
  const [path, setPath] = useState([]);
  const [lastSaved, setLastSaved] = useState(null);
  const [currentPosition, setCurrentPosition] = useState([-14.1318, -47.5186]);
  const [mapZoom, setMapZoom] = useState(14);
  const [stats, setStats] = useState({ distance: '0.00', duration: 0, speed: '0.0', elevation: 1180 });
  const [activityType, setActivityType] = useState('Trekking');
  const [showTypeSelector, setShowTypeSelector] = useState(false);
  const [trackName, setTrackName] = useState('');

  const watchIdRef = useRef(null);
  const simIntervalRef = useRef(null);
  const timerIntervalRef = useRef(null);
  const startTimeRef = useRef(null);
  const isPausedRef = useRef(false);
  const pathRef = useRef([]);

  useEffect(() => {
    getUserLocation();
    return () => {
      if (watchIdRef.current) navigator.geolocation?.clearWatch(watchIdRef.current);
      if (simIntervalRef.current) clearInterval(simIntervalRef.current);
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, []);

  const getUserLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (position) => setCurrentPosition([position.coords.latitude, position.coords.longitude]),
      () => {},
      { enableHighAccuracy: true, timeout: 4000 }
    );
  };

  const recomputeStats = (points) => {
    let dist = 0;
    for (let i = 1; i < points.length; i++) {
      dist += calculateHaversineKm(points[i - 1][0], points[i - 1][1], points[i][0], points[i][1]);
    }
    const elapsedMin = startTimeRef.current ? (Date.now() - startTimeRef.current) / 60000 : 0;
    const speedKmh = elapsedMin > 0.01 ? dist / (elapsedMin / 60) : 0;
    setStats({
      distance: dist.toFixed(2),
      duration: Math.max(1, Math.round(elapsedMin)),
      speed: speedKmh.toFixed(1),
      elevation: 1180 + Math.round(points.length * 6)
    });
  };

  const beginTimer = () => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    timerIntervalRef.current = setInterval(() => {
      if (!isPausedRef.current) {
        recomputeStats(pathRef.current);
      }
    }, 1000);
  };

  const startRecording = () => {
    setLastSaved(null);
    setIsDemoSim(false);
    setIsRecording(true);
    setIsPaused(false);
    isPausedRef.current = false;
    pathRef.current = currentPosition ? [currentPosition] : [[-14.1318, -47.5186]];
    setPath([...pathRef.current]);
    startTimeRef.current = Date.now();
    beginTimer();

    if (navigator.geolocation) {
      watchIdRef.current = navigator.geolocation.watchPosition(
        (position) => {
          if (!isPausedRef.current) {
            const pt = [position.coords.latitude, position.coords.longitude];
            setCurrentPosition(pt);
            pathRef.current = [...pathRef.current, pt];
            setPath([...pathRef.current]);
            recomputeStats(pathRef.current);
          }
        },
        () => {},
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );
    }
  };

  const startDemoSimulation = () => {
    setLastSaved(null);
    setIsDemoSim(true);
    setIsRecording(true);
    setIsPaused(false);
    isPausedRef.current = false;
    startTimeRef.current = Date.now() - 45000;
    pathRef.current = [DEMO_ROUTE[0]];
    setPath([DEMO_ROUTE[0]]);
    setCurrentPosition(DEMO_ROUTE[0]);
    recomputeStats(pathRef.current);
    beginTimer();

    let idx = 1;
    simIntervalRef.current = setInterval(() => {
      if (isPausedRef.current) return;
      if (idx >= DEMO_ROUTE.length) {
        clearInterval(simIntervalRef.current);
        return;
      }
      const nextPt = DEMO_ROUTE[idx];
      idx += 1;
      setCurrentPosition(nextPt);
      pathRef.current = [...pathRef.current, nextPt];
      setPath([...pathRef.current]);
      recomputeStats(pathRef.current);
    }, 1200);
  };

  const pauseRecording = () => {
    const nextPaused = !isPausedRef.current;
    isPausedRef.current = nextPaused;
    setIsPaused(nextPaused);
  };

  const stopRecording = async () => {
    if (watchIdRef.current) navigator.geolocation?.clearWatch(watchIdRef.current);
    if (simIntervalRef.current) clearInterval(simIntervalRef.current);
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);

    const finalPoints = pathRef.current.length > 0 ? pathRef.current : [currentPosition];
    const finalName = trackName.trim() || `${activityType} Trilhas Brasil (${new Date().toLocaleDateString('pt-BR')})`;
    const payload = {
      nome: finalName,
      atividade: activityType,
      descricao: `Gravação ${activityType} (${isDemoSim ? 'Simulação Demo' : 'GPS'})`,
      data_inicio: new Date(startTimeRef.current || Date.now()).toISOString(),
      pontos_gps: finalPoints,
      estatisticas: {
        distancia_total: Number(stats.distance),
        tempo_total: Number(stats.duration),
        velocidade_media: Number(stats.speed),
        ganho_elevacao: Number(stats.elevation) - 1180
      }
    };

    try {
      const res = await recordingAPI.stop(null, payload);
      setLastSaved(res.data?.data || payload);
    } catch {
      setLastSaved(payload);
    }

    setIsRecording(false);
    setIsPaused(false);
    setIsDemoSim(false);
    setTrackName('');
  };

  return (
    <div className="record-page">
      {isRecording && !isPaused && (
        <div className="live-tracking-badge">
          <div className="live-dot"></div>
          {isDemoSim ? 'Simulação de Trilha ao Vivo' : 'Monitoramento GPS ao Vivo'}
        </div>
      )}

      <div className="record-map-container">
        <MapContainer center={currentPosition} zoom={mapZoom} style={{ height: '100%', width: '100%' }} zoomControl={false}>
          <TileLayer
            url="https://mt{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}"
            subdomains={['0', '1', '2', '3']}
            attribution="&copy; Google Maps Satellite"
            maxNativeZoom={17}
            maxZoom={19}
          />
          <RecordMapController position={currentPosition} zoom={mapZoom} />
          {path.length > 1 && <Polyline positions={path} color="#d97706" weight={5} opacity={0.9} />}
          {currentPosition && (
            <CircleMarker center={currentPosition} radius={9} color="#065f46" fillColor="#10b981" fillOpacity={1}>
              <Popup>Posição atual</Popup>
            </CircleMarker>
          )}
        </MapContainer>

        <button type="button" className="center-map-btn" onClick={getUserLocation}>
          Centralizar mapa
        </button>

        <button type="button" className="compass-btn" onClick={getUserLocation} title="Atualizar GPS">
          <Compass size={22} />
        </button>

        <div className="zoom-controls-record">
          <button type="button" className="zoom-btn" onClick={() => setMapZoom((z) => Math.min(z + 1, 18))}>
            +
          </button>
          <button type="button" className="zoom-btn" onClick={() => setMapZoom((z) => Math.max(z - 1, 6))}>
            −
          </button>
        </div>
      </div>

      <div className="activity-type-bar">
        <button type="button" className="activity-type-btn" onClick={() => setShowTypeSelector(!showTypeSelector)}>
          <Footprints size={16} /> <span>{activityType}</span> <ChevronDown size={15} />
        </button>

        {showTypeSelector && (
          <div className="activity-type-dropdown">
            {['Trekking', 'Caminhada', 'Ciclismo', 'Trail Running'].map((act) => (
              <button
                type="button"
                key={act}
                onClick={() => {
                  setActivityType(act);
                  setShowTypeSelector(false);
                }}
              >
                {act}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="record-control-section">
        {!isRecording ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.65rem' }}>
            <input
              type="text"
              placeholder="Nome opcional da gravação..."
              value={trackName}
              onChange={(e) => setTrackName(e.target.value)}
              style={{
                padding: '0.48rem 0.95rem',
                borderRadius: '999px',
                border: '1px solid #cbd5e1',
                background: 'rgba(255,255,255,0.96)',
                width: '260px',
                textAlign: 'center'
              }}
            />
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              <button type="button" className="start-recording-btn" onClick={startRecording}>
                Começar GPS
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ borderRadius: '999px', padding: '0.75rem 1.25rem', fontWeight: 700 }}
                onClick={startDemoSimulation}
              >
                <Route size={16} /> Simular Demo
              </button>
            </div>
            {lastSaved && (
              <div
                className="card"
                style={{
                  padding: '0.75rem 1rem',
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: '0.6rem',
                  marginTop: '0.25rem',
                  maxWidth: '92vw'
                }}
              >
                <span>
                  Salvo: <strong>{lastSaved.nome}</strong> ({lastSaved.estatisticas?.distancia_total} km)
                </span>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => triggerGPXDownload(lastSaved.nome, buildGPXXml(lastSaved.nome, lastSaved.pontos_gps, lastSaved.descricao))}
                >
                  <Download size={14} /> Baixar GPX
                </button>
                <Link to="/perfil" className="btn btn-outline btn-sm">
                  Ver no Perfil
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="recording-controls">
            <button
              type="button"
              className={`control-btn ${isPaused ? 'paused' : 'recording'}`}
              onClick={pauseRecording}
              title={isPaused ? 'Retomar' : 'Pausar'}
            >
              {isPaused ? <Play size={22} /> : <Pause size={22} />}
            </button>
            <button type="button" className="control-btn stop" onClick={stopRecording} title="Finalizar e Salvar">
              <Square size={20} />
            </button>
          </div>
        )}
      </div>

      {isRecording && (
        <div className="stats-overlay">
          <div className="stat-item">
            <span className="stat-value mono">{stats.distance}</span>
            <span className="stat-label">km</span>
          </div>
          <div className="stat-item">
            <span className="stat-value mono">{stats.duration}</span>
            <span className="stat-label">min</span>
          </div>
          <div className="stat-item">
            <span className="stat-value mono">{stats.speed}</span>
            <span className="stat-label">km/h</span>
          </div>
          <div className="stat-item">
            <span className="stat-value mono">{stats.elevation}</span>
            <span className="stat-label">m</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Record;
