import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Map as MapLibreMap, setWorkerUrl } from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';

setWorkerUrl(new URL(maplibreWorkerUrl, window.location.href).href);
import {
  FaSearch,
  FaLayerGroup,
  FaMapMarkerAlt,
  FaGlobeAmericas,
  FaCloudSun,
  FaRoute,
  FaSync,
  FaCompass,
  FaChevronLeft,
  FaChevronRight,
  FaTimes,
  FaDownload,
  FaDirections,
  FaSatellite,
  FaCamera,
  FaRedoAlt,
  FaBookOpen
} from 'react-icons/fa';
import { trailAPI } from '../services/api';
import { GOIAS_TRAILS, buildGPXXml, triggerGPXDownload } from '../data/goiasTrailsData';
import {
  GOIAS_REGIONS,
  TERRARIUM_DEM_TILES,
  WAYMARKED_HIKING_OVERLAY,
  detectUserLocationLive,
  discoverLiveTrailsInBounds,
  fetchFootRouteOSRM,
  fetchRealtimeWeather,
  getGoogleEarthUrl,
  getGoogleMapsDirUrl,
  haversineDistanceKm,
  searchLiveGoiasPlaces
} from '../services/geoAPIs';
import './Explore.css';

const EARTH_BASEMAPS = [
  { id: 'layer-google-hybrid', key: 'google_hybrid', label: 'Google Earth Híbrido' },
  { id: 'layer-google-sat', key: 'google_sat', label: 'Google Satélite Puro' },
  { id: 'layer-esri-sat', key: 'esri_sat', label: 'Esri Maxar Satélite HD' },
  { id: 'layer-topo', key: 'topo', label: 'Topográfico (Curvas)' }
];

const CATEGORIES = [
  { id: '', label: 'Todas' },
  { id: 'cachoeira', label: '💧 Cachoeiras' },
  { id: 'trilha', label: '🥾 Trilhas' },
  { id: 'parque', label: '🏞️ Parques' },
  { id: 'caverna', label: '🕳️ Cavernas' },
  { id: 'mirante', label: '🔭 Mirantes' }
];

function trailsToPointsGeoJSON(list) {
  return {
    type: 'FeatureCollection',
    features: (list || [])
      .filter((t) => t?.localizacao?.coordenadas?.coordinates?.length >= 2)
      .map((t) => ({
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: [
            Number(t.localizacao.coordenadas.coordinates[0]),
            Number(t.localizacao.coordenadas.coordinates[1])
          ]
        },
        properties: {
          id: t._id,
          nome: t.nome,
          municipio: t.localizacao?.municipio || 'Goiás',
          categoria: t.categoria || 'trilha',
          isLive: String(t._id || '').startsWith('live-')
        }
      }))
  };
}

function trailsToRoutesGeoJSON(list) {
  return {
    type: 'FeatureCollection',
    features: (list || [])
      .filter((t) => Array.isArray(t.rota) && t.rota.length > 1)
      .map((t) => ({
        type: 'Feature',
        geometry: {
          type: 'LineString',
          coordinates: t.rota.map(([lat, lng]) => [Number(lng), Number(lat)])
        },
        properties: {
          id: t._id,
          nome: t.nome
        }
      }))
  };
}

const Explore = () => {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const mapReadyRef = useRef(false);
  const orbitFrameRef = useRef(null);
  const allTrailsRef = useRef(GOIAS_TRAILS);

  const [curatedTrails, setCuratedTrails] = useState(GOIAS_TRAILS);
  const [liveTrails, setLiveTrails] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [activeRegion, setActiveRegion] = useState('todos');

  const [drawerOpen, setDrawerOpen] = useState(true);
  const [showLayersMenu, setShowLayersMenu] = useState(false);
  const [activeBasemap, setActiveBasemap] = useState('google_hybrid');
  const [showWaymarked, setShowWaymarked] = useState(true);
  const [is3D, setIs3D] = useState(true);
  const [orbiting, setOrbiting] = useState(false);

  const [selectedTrail, setSelectedTrail] = useState(null);
  const [cardImgMode, setCardImgMode] = useState('photo');
  const [userLocation, setUserLocation] = useState(null);
  const [weather, setWeather] = useState(null);
  const [osrmRoute, setOsrmRoute] = useState(null);
  const [searchingLive, setSearchingLive] = useState(false);
  const [scanningLive, setScanningLive] = useState(false);
  const [statusMsg, setStatusMsg] = useState('Google Earth 3D ativo • Terreno real de Goiás');

  useEffect(() => {
    trailAPI
      .getAll()
      .then((res) => setCuratedTrails(res.data?.data || []))
      .catch(() => {});

    detectUserLocationLive()
      .then((loc) => setUserLocation(loc))
      .catch(() => {});

    fetchRealtimeWeather(-14.1318, -47.5186)
      .then((w) => setWeather(w))
      .catch(() => {});
  }, []);

  const combinedTrails = useMemo(() => {
    const map = new Map();
    [...curatedTrails, ...liveTrails].forEach((t) => {
      if (t && t._id && !map.has(t._id)) map.set(t._id, t);
    });
    return Array.from(map.values());
  }, [curatedTrails, liveTrails]);

  const filteredTrails = useMemo(() => {
    let list = combinedTrails;
    if (categoryFilter) {
      list = list.filter((t) => (t.categoria || 'trilha') === categoryFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (t) =>
          t.nome?.toLowerCase().includes(q) ||
          t.localizacao?.municipio?.toLowerCase().includes(q) ||
          t.localizacao?.regiao?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [combinedTrails, categoryFilter, searchQuery]);

  useEffect(() => {
    allTrailsRef.current = combinedTrails;
  }, [combinedTrails]);

  // Initialize MapLibre GL JS 3D Earth Engine
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return undefined;

    let map;
    try {
      map = new MapLibreMap({
        container: mapContainerRef.current,
        center: [-50.35, -15.85],
        zoom: 6.1,
        pitch: 42,
        bearing: -6,
        maxPitch: 80,
        antialias: true,
        style: {
          version: 8,
          sources: {
            google_hybrid: {
              type: 'raster',
              tiles: [
                'https://mt0.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
                'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
                'https://mt2.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
                'https://mt3.google.com/vt/lyrs=y&x={x}&y={y}&z={z}'
              ],
              tileSize: 256,
              attribution: '&copy; Google Earth / Maps'
            },
            google_sat: {
              type: 'raster',
              tiles: [
                'https://mt0.google.com/vt/lyrs=s&x={x}&y={y}&z={z}',
                'https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}',
                'https://mt2.google.com/vt/lyrs=s&x={x}&y={y}&z={z}',
                'https://mt3.google.com/vt/lyrs=s&x={x}&y={y}&z={z}'
              ],
              tileSize: 256,
              attribution: '&copy; Google Satellite'
            },
            esri_sat: {
              type: 'raster',
              tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
              tileSize: 256,
              attribution: '&copy; Esri Maxar'
            },
            esri_labels: {
              type: 'raster',
              tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}'],
              tileSize: 256
            },
            topo: {
              type: 'raster',
              tiles: [
                'https://a.tile.opentopomap.org/{z}/{x}/{y}.png',
                'https://b.tile.opentopomap.org/{z}/{x}/{y}.png'
              ],
              tileSize: 256,
              maxzoom: 17,
              attribution: '&copy; OpenTopoMap'
            },
            waymarked: {
              type: 'raster',
              tiles: [WAYMARKED_HIKING_OVERLAY.url],
              tileSize: 256
            },
            terrainSource: {
              type: 'raster-dem',
              tiles: TERRARIUM_DEM_TILES,
              encoding: 'terrarium',
              tileSize: 256,
              maxzoom: 15
            },
            'trail-routes': {
              type: 'geojson',
              data: trailsToRoutesGeoJSON(allTrailsRef.current)
            },
            'osrm-route': {
              type: 'geojson',
              data: { type: 'FeatureCollection', features: [] }
            },
            'user-location': {
              type: 'geojson',
              data: { type: 'FeatureCollection', features: [] }
            },
            'trail-points': {
              type: 'geojson',
              data: trailsToPointsGeoJSON(allTrailsRef.current)
            }
          },
          layers: [
            { id: 'bg', type: 'background', paint: { 'background-color': '#0b1e13' } },
            { id: 'layer-google-hybrid', type: 'raster', source: 'google_hybrid', layout: { visibility: 'visible' } },
            { id: 'layer-google-sat', type: 'raster', source: 'google_sat', layout: { visibility: 'none' } },
            { id: 'layer-esri-sat', type: 'raster', source: 'esri_sat', layout: { visibility: 'none' } },
            { id: 'layer-esri-labels', type: 'raster', source: 'esri_labels', layout: { visibility: 'none' } },
            { id: 'layer-topo', type: 'raster', source: 'topo', layout: { visibility: 'none' } },
            {
              id: 'layer-waymarked',
              type: 'raster',
              source: 'waymarked',
              layout: { visibility: 'visible' },
              paint: { 'raster-opacity': 0.82 }
            },
            {
              id: 'trail-routes-line',
              type: 'line',
              source: 'trail-routes',
              paint: {
                'line-color': '#ffb300',
                'line-width': 4,
                'line-opacity': 0.92
              }
            },
            {
              id: 'osrm-route-line',
              type: 'line',
              source: 'osrm-route',
              paint: {
                'line-color': '#00e5ff',
                'line-width': 5,
                'line-dasharray': [2, 1.5]
              }
            },
            {
              id: 'user-location-dot',
              type: 'circle',
              source: 'user-location',
              paint: {
                'circle-radius': 8,
                'circle-color': '#2979ff',
                'circle-stroke-width': 3,
                'circle-stroke-color': '#ffffff'
              }
            },
            {
              id: 'trail-points-halo',
              type: 'circle',
              source: 'trail-points',
              paint: {
                'circle-radius': 13,
                'circle-color': 'rgba(255, 255, 255, 0.28)',
                'circle-stroke-width': 0
              }
            },
            {
              id: 'trail-points-circle',
              type: 'circle',
              source: 'trail-points',
              paint: {
                'circle-radius': ['case', ['get', 'isLive'], 7, 8.5],
                'circle-color': [
                  'match',
                  ['get', 'categoria'],
                  'cachoeira',
                  '#00acc1',
                  'parque',
                  '#43a047',
                  'caverna',
                  '#8e24aa',
                  'mirante',
                  '#fb8c00',
                  '#2e7d32'
                ],
                'circle-stroke-width': 2.5,
                'circle-stroke-color': '#ffffff'
              }
            }
          ]
        }
      });

      mapRef.current = map;

      const stopOrbitOnInteract = () => setOrbiting(false);
      map.on('mousedown', stopOrbitOnInteract);
      map.on('touchstart', stopOrbitOnInteract);
      map.on('wheel', stopOrbitOnInteract);

      map.on('mouseenter', 'trail-points-circle', () => {
        map.getCanvas().style.cursor = 'pointer';
      });
      map.on('mouseleave', 'trail-points-circle', () => {
        map.getCanvas().style.cursor = '';
      });

      map.on('click', 'trail-points-circle', (e) => {
        const clickedId = e.features?.[0]?.properties?.id;
        if (!clickedId) return;
        const match = allTrailsRef.current.find((t) => t._id === clickedId);
        if (match) selectAndFlyToTrail(match);
      });

      map.on('load', () => {
        mapReadyRef.current = true;
        try {
          map.setTerrain({ source: 'terrainSource', exaggeration: 1.75 });
        } catch {
          // Graceful if terrain fails in software renderer
        }

        try {
          if (typeof map.setSky === 'function') {
            map.setSky({
              'sky-color': '#183f5e',
              'horizon-color': '#78b594',
              'sky-horizon-blend': 0.5
            });
          }
        } catch {
          // ignore sky errors
        }

        map.getSource('trail-points')?.setData(trailsToPointsGeoJSON(allTrailsRef.current));
        map.getSource('trail-routes')?.setData(trailsToRoutesGeoJSON(allTrailsRef.current));
      });
    } catch (err) {
      console.error('MapLibre init error:', err);
      setStatusMsg('Visualização 3D simplificada ativa');
    }

    return () => {
      if (orbitFrameRef.current) cancelAnimationFrame(orbitFrameRef.current);
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      mapReadyRef.current = false;
    };
  }, []);

  // Keep GeoJSON sources synced when filters / live discoveries update
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const ptsSrc = map.getSource('trail-points');
    const rtsSrc = map.getSource('trail-routes');
    if (ptsSrc) ptsSrc.setData(trailsToPointsGeoJSON(filteredTrails));
    if (rtsSrc) rtsSrc.setData(trailsToRoutesGeoJSON(filteredTrails));
  }, [filteredTrails]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReadyRef.current || !userLocation) return;
    map.getSource('user-location')?.setData({
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          geometry: { type: 'Point', coordinates: [userLocation.lng, userLocation.lat] }
        }
      ]
    });
  }, [userLocation]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReadyRef.current) return;
    map.getSource('osrm-route')?.setData({
      type: 'FeatureCollection',
      features: osrmRoute?.coordinates
        ? [
            {
              type: 'Feature',
              geometry: {
                type: 'LineString',
                coordinates: osrmRoute.coordinates.map(([lat, lng]) => [lng, lat])
              }
            }
          ]
        : []
    });
  }, [osrmRoute]);

  // Switch Basemap cleanly
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReadyRef.current) return;
    EARTH_BASEMAPS.forEach((b) => {
      if (map.getLayer(b.id)) {
        map.setLayoutProperty(b.id, 'visibility', b.key === activeBasemap ? 'visible' : 'none');
      }
    });
    if (map.getLayer('layer-esri-labels')) {
      map.setLayoutProperty('layer-esri-labels', 'visibility', activeBasemap === 'esri_sat' ? 'visible' : 'none');
    }
    if (map.getLayer('layer-waymarked')) {
      map.setLayoutProperty('layer-waymarked', 'visibility', showWaymarked ? 'visible' : 'none');
    }
  }, [activeBasemap, showWaymarked]);

  // Toggle 3D Terrain & Pitch
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReadyRef.current) return;
    try {
      map.setTerrain(is3D ? { source: 'terrainSource', exaggeration: 1.75 } : null);
      map.easeTo({ pitch: is3D ? 56 : 0, bearing: is3D ? -14 : 0, duration: 700 });
    } catch {
      // ignore
    }
  }, [is3D]);

  // Smooth 360° Orbit Tour
  useEffect(() => {
    if (!orbiting) {
      if (orbitFrameRef.current) cancelAnimationFrame(orbitFrameRef.current);
      return undefined;
    }
    const tick = () => {
      const map = mapRef.current;
      if (!map || !orbiting) return;
      map.setBearing((map.getBearing() + 0.16) % 360);
      orbitFrameRef.current = requestAnimationFrame(tick);
    };
    orbitFrameRef.current = requestAnimationFrame(tick);
    return () => {
      if (orbitFrameRef.current) cancelAnimationFrame(orbitFrameRef.current);
    };
  }, [orbiting]);

  const selectAndFlyToTrail = (trail) => {
    setSelectedTrail(trail);
    setCardImgMode('photo');
    setOrbiting(false);
    const coords = trail?.localizacao?.coordenadas?.coordinates;
    if (coords && coords.length >= 2) {
      const [lng, lat] = coords;
      mapRef.current?.flyTo({
        center: [lng, lat],
        zoom: 13.6,
        pitch: is3D ? 62 : 0,
        bearing: is3D ? -22 : 0,
        speed: 1.15,
        essential: true
      });
      setStatusMsg(`Sobrevoando ${trail.nome} (${trail.localizacao.municipio})`);
      fetchRealtimeWeather(lat, lng).then((w) => w && setWeather(w)).catch(() => {});
    }
  };

  const handleRegionJump = (region) => {
    setActiveRegion(region.id);
    setOrbiting(false);
    mapRef.current?.flyTo({
      center: [region.center[1], region.center[0]],
      zoom: region.id === 'todos' ? 6.4 : region.zoom,
      pitch: region.id === 'todos' ? (is3D ? 44 : 0) : is3D ? 58 : 0,
      bearing: is3D ? -12 : 0,
      speed: 1.1
    });
    setStatusMsg(`Região em foco: ${region.label}`);
    fetchRealtimeWeather(region.center[0], region.center[1]).then((w) => w && setWeather(w)).catch(() => {});
  };

  const handleLiveSearch = async () => {
    const q = searchQuery.trim();
    if (!q) return;
    try {
      setSearchingLive(true);
      setStatusMsg(`Buscando "${q}" em tempo real em Goiás...`);
      const found = await searchLiveGoiasPlaces(q);
      setLiveTrails(found);
      const localMatch = curatedTrails.find(
        (t) => t.nome.toLowerCase().includes(q.toLowerCase()) || t.localizacao.municipio.toLowerCase().includes(q.toLowerCase())
      );
      const firstHit = localMatch || found[0];
      if (firstHit) {
        selectAndFlyToTrail(firstHit);
      }
      setStatusMsg(`${filteredTrails.length} curadas + ${found.length} descobertas OSM para "${q}"`);
    } finally {
      setSearchingLive(false);
    }
  };

  const handleScanBounds = async () => {
    const map = mapRef.current;
    if (!map || scanningLive) return;
    try {
      setScanningLive(true);
      setStatusMsg('Escaneando cachoeiras e trilhas OSM na visão atual...');
      const b = map.getBounds();
      const { trails: found, sourcesUsed } = await discoverLiveTrailsInBounds({
        south: b.getSouth(),
        west: b.getWest(),
        north: b.getNorth(),
        east: b.getEast()
      });
      setLiveTrails(found);
      if (found.length > 0) {
        setStatusMsg(`+${found.length} pontos carregados em tempo real (${sourcesUsed.join(' + ') || 'OSM'})`);
      } else {
        setStatusMsg('Aproxime um pouco o zoom sobre uma cidade ou parque e clique em Buscar Aqui.');
      }
    } finally {
      setScanningLive(false);
    }
  };

  const handleLocateMe = async () => {
    const loc = await detectUserLocationLive();
    setUserLocation(loc);
    mapRef.current?.flyTo({
      center: [loc.lng, loc.lat],
      zoom: 11.5,
      pitch: is3D ? 54 : 0
    });
    setStatusMsg(`Centralizado em: ${loc.city}`);
  };

  const handleTraceOSRM = async (trail) => {
    const coords = trail?.localizacao?.coordenadas?.coordinates;
    if (!coords) return;
    const loc = userLocation || (await detectUserLocationLive());
    setUserLocation(loc);
    setStatusMsg(`Traçando rota a pé OSRM até ${trail.nome}...`);
    const route = await fetchFootRouteOSRM([loc.lat, loc.lng], [coords[1], coords[0]]);
    if (route) {
      setOsrmRoute(route);
      setStatusMsg(`Rota a pé OSRM: ${route.distanceKm} km (~${route.durationMin} min)`);
    } else {
      setStatusMsg('Trecho rural sem malha OSRM contínua — abra Google Maps Rotas ou baixe o GPX.');
    }
  };

  const selectedCoords = selectedTrail?.localizacao?.coordenadas?.coordinates;
  const selLat = selectedCoords?.[1];
  const selLng = selectedCoords?.[0];
  const cardImg =
    selectedTrail &&
    (cardImgMode === 'satellite'
      ? selectedTrail.foto_satelite || selectedTrail.fotos?.[0]
      : selectedTrail.fotos?.[0] || selectedTrail.foto_satelite);

  return (
    <div className="earth-explore-page">
      {/* WebGL 3D Google Earth Container */}
      <div ref={mapContainerRef} className="earth-map-canvas" />

      {/* Left Intuitive Drawer */}
      <aside className={`earth-drawer ${drawerOpen ? 'open' : 'collapsed'}`}>
        <div className="earth-drawer-header">
          <div>
            <h2>🌍 Goiás 3D — Trilhas</h2>
            <small>{filteredTrails.length} de {combinedTrails.length} trilhas • 246 cidades IBGE</small>
          </div>
          <button
            type="button"
            className="drawer-close-btn"
            onClick={() => setDrawerOpen(false)}
            title="Recolher painel"
          >
            <FaChevronLeft />
          </button>
        </div>

        {/* Easy Search */}
        <div className="earth-search-box">
          <div className="earth-search-input-wrap">
            <FaSearch />
            <input
              type="text"
              placeholder="Cidade, cachoeira ou trilha..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLiveSearch()}
            />
          </div>
          <button type="button" className="earth-search-btn" onClick={handleLiveSearch} disabled={searchingLive}>
            {searchingLive ? '...' : 'Ir'}
          </button>
        </div>

        {/* 1-Click Category Filter */}
        <div className="earth-cat-chips">
          {CATEGORIES.map((c) => (
            <button
              key={c.id || 'all'}
              type="button"
              className={`earth-chip ${categoryFilter === c.id ? 'active' : ''}`}
              onClick={() => setCategoryFilter(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Region Quick Jump */}
        <div className="earth-region-row">
          <label htmlFor="earth-region-select">Região de Goiás:</label>
          <select
            id="earth-region-select"
            value={activeRegion}
            onChange={(e) => {
              const found = GOIAS_REGIONS.find((r) => r.id === e.target.value);
              if (found) handleRegionJump(found);
            }}
          >
            {GOIAS_REGIONS.map((reg) => (
              <option key={reg.id} value={reg.id}>
                {reg.label}
              </option>
            ))}
          </select>
        </div>

        {/* Scrollable Trail List */}
        <div className="earth-trail-list">
          {filteredTrails.map((trail) => {
            const coords = trail.localizacao?.coordenadas?.coordinates;
            const dist =
              userLocation && coords
                ? haversineDistanceKm(userLocation.lat, userLocation.lng, coords[1], coords[0]).toFixed(0)
                : null;
            const isSel = selectedTrail?._id === trail._id;

            return (
              <button
                key={trail._id}
                type="button"
                className={`earth-trail-item ${isSel ? 'selected' : ''}`}
                onClick={() => selectAndFlyToTrail(trail)}
              >
                <img
                  src={trail.fotos?.[0] || trail.foto_satelite}
                  alt={trail.nome}
                  className="earth-item-thumb"
                  loading="lazy"
                />
                <div className="earth-item-info">
                  <strong>{trail.nome}</strong>
                  <span>📍 {trail.localizacao?.municipio}</span>
                  <div className="earth-item-meta">
                    <span>🥾 {trail.extensao_km}km</span>
                    <span>• {trail.dificuldade}</span>
                    {dist && <span>• {dist} km</span>}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {!drawerOpen && (
        <button
          type="button"
          className="earth-drawer-reopen"
          onClick={() => setDrawerOpen(true)}
        >
          <FaChevronRight /> Trilhas ({filteredTrails.length})
        </button>
      )}

      {/* Right Google Earth Controls Dock */}
      <div className="earth-right-dock">
        <button
          type="button"
          className={`dock-btn ${is3D ? 'active' : ''}`}
          onClick={() => setIs3D((prev) => !prev)}
          title="Alternar relevo 3D Google Earth / 2D plano"
        >
          <strong>{is3D ? '3D' : '2D'}</strong>
          <span>{is3D ? 'Relevo 3D' : 'Mapa 2D'}</span>
        </button>

        <button
          type="button"
          className={`dock-btn ${orbiting ? 'active-orange' : ''}`}
          onClick={() => setOrbiting((prev) => !prev)}
          title="Girar câmera 360 graus ao redor da vista"
        >
          <FaRedoAlt className={orbiting ? 'spin-slow' : ''} />
          <span>{orbiting ? 'Parar 360°' : 'Girar 360°'}</span>
        </button>

        <button
          type="button"
          className={`dock-btn ${showLayersMenu ? 'active' : ''}`}
          onClick={() => setShowLayersMenu((prev) => !prev)}
          title="Escolher camada de Satélite ou Topo"
        >
          <FaLayerGroup />
          <span>Camadas</span>
        </button>

        <button type="button" className="dock-btn" onClick={handleLocateMe} title="Ir para sua localização">
          <FaMapMarkerAlt />
          <span>Onde Estou</span>
        </button>

        <button
          type="button"
          className="dock-btn"
          onClick={handleScanBounds}
          disabled={scanningLive}
          title="Buscar trilhas e cachoeiras OSM nesta tela"
        >
          <FaSync className={scanningLive ? 'spin-slow' : ''} />
          <span>Buscar Aqui</span>
        </button>

        <div className="dock-zoom-group">
          <button type="button" onClick={() => mapRef.current?.zoomIn()} title="Aproximar">
            +
          </button>
          <button type="button" onClick={() => mapRef.current?.zoomOut()} title="Afastar">
            −
          </button>
          <button
            type="button"
            onClick={() => mapRef.current?.easeTo({ bearing: 0, pitch: is3D ? 45 : 0 })}
            title="Alinhar ao Norte"
          >
            <FaCompass />
          </button>
        </div>
      </div>

      {/* Layers Switcher Popover */}
      {showLayersMenu && (
        <div className="earth-layers-popover">
          <h4>
            <FaSatellite /> Camadas Google Earth & Satélite
          </h4>
          {EARTH_BASEMAPS.map((b) => (
            <button
              key={b.key}
              type="button"
              className={`layer-pop-item ${activeBasemap === b.key ? 'active' : ''}`}
              onClick={() => {
                setActiveBasemap(b.key);
                setStatusMsg(`Camada ativa: ${b.label}`);
              }}
            >
              {b.label}
            </button>
          ))}
          <label className="layer-pop-check">
            <input
              type="checkbox"
              checked={showWaymarked}
              onChange={(e) => setShowWaymarked(e.target.checked)}
            />
            <span>Mostrar trilhas OSM (Waymarked Trails)</span>
          </label>
        </div>
      )}

      {/* Selected Trail Google Earth Knowledge Card */}
      {selectedTrail && (
        <div className="earth-knowledge-card">
          <button
            type="button"
            className="knowledge-close"
            onClick={() => setSelectedTrail(null)}
            title="Fechar ficha"
          >
            <FaTimes />
          </button>

          <div className="knowledge-media">
            <img src={cardImg} alt={selectedTrail.nome} />
            <div className="knowledge-media-toggle">
              <button
                type="button"
                className={cardImgMode === 'photo' ? 'active' : ''}
                onClick={() => setCardImgMode('photo')}
              >
                <FaCamera /> Foto Real
              </button>
              <button
                type="button"
                className={cardImgMode === 'satellite' ? 'active' : ''}
                onClick={() => setCardImgMode('satellite')}
              >
                <FaSatellite /> Satélite
              </button>
            </div>
          </div>

          <div className="knowledge-body">
            <small className="knowledge-region">
              {selectedTrail.localizacao?.municipio}, GO • {selectedTrail.localizacao?.regiao}
            </small>
            <h3>{selectedTrail.nome}</h3>
            <p className="knowledge-desc">{selectedTrail.descricao.slice(0, 128)}...</p>

            <div className="knowledge-stats">
              <span>🥾 {selectedTrail.extensao_km} km</span>
              <span>⛰️ {selectedTrail.desnivel_metros}m</span>
              <span>⏱️ {selectedTrail.tempo_estimado_horas}h</span>
              <span>⚡ {selectedTrail.dificuldade}</span>
            </div>

            <div className="knowledge-actions">
              <Link to={`/trilhas/${selectedTrail._id}`} className="k-btn primary">
                <FaBookOpen /> Guia Completo
              </Link>
              {selLat != null && selLng != null && (
                <>
                  <a
                    href={getGoogleEarthUrl(selLat, selLng)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="k-btn earth"
                  >
                    <FaGlobeAmericas /> Google Earth 3D
                  </a>
                  <a
                    href={getGoogleMapsDirUrl(selLat, selLng)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="k-btn neutral"
                  >
                    <FaDirections /> Como Chegar
                  </a>
                </>
              )}
              <button
                type="button"
                className="k-btn neutral"
                onClick={() => handleTraceOSRM(selectedTrail)}
              >
                <FaRoute /> Rota a Pé
              </button>
              <button
                type="button"
                className="k-btn neutral"
                onClick={() => {
                  const pts =
                    selectedTrail.rota?.length > 0 ? selectedTrail.rota : [[selLat, selLng]];
                  triggerGPXDownload(
                    selectedTrail.nome,
                    buildGPXXml(selectedTrail.nome, pts, selectedTrail.descricao)
                  );
                }}
              >
                <FaDownload /> GPX
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Live Telemetry & Weather HUD */}
      <div className={`earth-status-hud ${drawerOpen ? 'shifted' : ''}`}>
        <div className="earth-pill">
          <span className="earth-dot"></span>
          <span>{statusMsg}</span>
        </div>
        {weather && (
          <div className="earth-pill">
            <FaCloudSun />
            <span>
              {weather.icon} {weather.tempC}°C • {weather.humidity}% UR • {weather.conditionPt}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default Explore;
