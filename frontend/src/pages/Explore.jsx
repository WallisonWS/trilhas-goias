import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Map as MapLibreMap, Marker, Popup, setWorkerUrl } from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';
import {
  BookOpen,
  Camera,
  ChevronLeft,
  ChevronRight,
  CloudSun,
  Compass,
  Download,
  ExternalLink,
  Footprints,
  Globe,
  Layers,
  LocateFixed,
  MapPin,
  Mountain,
  Navigation,
  Plane,
  RefreshCw,
  RotateCw,
  Route,
  Satellite,
  Search,
  Timer,
  X,
  Zap
} from 'lucide-react';
import CategoryIcon, { CATEGORY_LABELS, formatDifficulty } from '../components/CategoryIcon';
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
  getGoogleMapsEmbedUrl,
  getGoogleStreetViewUrl,
  haversineDistanceKm,
  searchLiveGoiasPlaces
} from '../services/geoAPIs';
import './Explore.css';

setWorkerUrl(new URL(maplibreWorkerUrl, window.location.href).href);

const EARTH_BASEMAPS = [
  { id: 'layer-google-hybrid', key: 'google_hybrid', label: 'Google Earth Híbrido' },
  { id: 'layer-google-sat', key: 'google_sat', label: 'Google Satélite Puro' },
  { id: 'layer-esri-sat', key: 'esri_sat', label: 'Esri Maxar Satélite HD' },
  { id: 'layer-topo', key: 'topo', label: 'Topográfico (Curvas)' }
];

const CATEGORIES = [
  { id: '', label: CATEGORY_LABELS[''] },
  { id: 'cachoeira', label: CATEGORY_LABELS.cachoeira },
  { id: 'trilha', label: CATEGORY_LABELS.trilha },
  { id: 'parque', label: CATEGORY_LABELS.parque },
  { id: 'caverna', label: CATEGORY_LABELS.caverna },
  { id: 'mirante', label: CATEGORY_LABELS.mirante }
];

const TOUR_STOPS = [
  {
    name: 'Chapada dos Veadeiros — Saltos & Rio Preto',
    center: [-47.8261, -14.1672],
    zoom: 12.6,
    pitch: 66,
    bearing: -28
  },
  {
    name: 'Vale da Lua — São Jorge',
    center: [-47.7897, -14.1844],
    zoom: 13.8,
    pitch: 62,
    bearing: 32
  },
  {
    name: 'Serra dos Pireneus — Pirenópolis',
    center: [-48.8548, -15.7982],
    zoom: 12.4,
    pitch: 64,
    bearing: -18
  },
  {
    name: 'Salto do Itiquira — Formosa (168m)',
    center: [-47.4525, -15.3672],
    zoom: 13.4,
    pitch: 65,
    bearing: 40
  },
  {
    name: 'Caverna Terra Ronca — São Domingos',
    center: [-46.3578, -13.7336],
    zoom: 12.8,
    pitch: 60,
    bearing: -35
  },
  {
    name: 'Serra de Caldas Novas — PESCAN',
    center: [-48.6656, -17.7847],
    zoom: 12.7,
    pitch: 62,
    bearing: 22
  },
  {
    name: 'Parque Nacional das Emas — Mineiros',
    center: [-52.8936, -18.1325],
    zoom: 11.4,
    pitch: 56,
    bearing: 0
  }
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
          km: t.extensao_km || 0,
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

function escapeHtml(text = '') {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const Explore = () => {
  const [searchParams] = useSearchParams();
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const mapReadyRef = useRef(false);
  const orbitFrameRef = useRef(null);
  const tourTimerRef = useRef(null);
  const hoverPopupRef = useRef(null);
  const markersRef = useRef([]);
  const allTrailsRef = useRef(GOIAS_TRAILS);

  const [curatedTrails, setCuratedTrails] = useState(GOIAS_TRAILS);
  const [liveTrails, setLiveTrails] = useState([]);
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('busca') || '');
  const [categoryFilter, setCategoryFilter] = useState(() => searchParams.get('categoria') || '');
  const [activeRegion, setActiveRegion] = useState(() => searchParams.get('regiao') || 'todos');

  const [drawerOpen, setDrawerOpen] = useState(true);
  const [showLayersMenu, setShowLayersMenu] = useState(false);
  const [activeBasemap, setActiveBasemap] = useState('google_hybrid');
  const [showWaymarked, setShowWaymarked] = useState(false);
  const [is3D, setIs3D] = useState(true);
  const [isGlobe, setIsGlobe] = useState(false);
  const [orbiting, setOrbiting] = useState(false);
  const [tourActive, setTourActive] = useState(false);
  const [tourStep, setTourStep] = useState(0);

  const [selectedTrail, setSelectedTrail] = useState(null);
  const [cardImgMode, setCardImgMode] = useState('photo');
  const [showMapsModal, setShowMapsModal] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [weather, setWeather] = useState(null);
  const [osrmRoute, setOsrmRoute] = useState(null);
  const [searchingLive, setSearchingLive] = useState(false);
  const [scanningLive, setScanningLive] = useState(false);
  const [telemetry, setTelemetry] = useState({ lat: -15.85, lng: -49.35, zoom: 6.6, pitch: 38, bearing: -6 });
  const [statusMsg, setStatusMsg] = useState('Google Earth 3D ativo • Relevo Terrarium de Goiás');

  useEffect(() => {
    trailAPI
      .getAll()
      .then((res) => setCuratedTrails(res.data?.data || GOIAS_TRAILS))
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

  // Initialize MapLibre GL JS v6 3D Earth Studio
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return undefined;

    let map;
    try {
      const initialRegionId = searchParams.get('regiao');
      const regHit = initialRegionId ? GOIAS_REGIONS.find((r) => r.id === initialRegionId) : null;
      const startCenter = regHit ? [regHit.center[1], regHit.center[0]] : [-49.35, -15.85];
      const startZoom = regHit && regHit.id !== 'todos' ? regHit.zoom : 6.6;

      map = new MapLibreMap({
        container: mapContainerRef.current,
        center: startCenter,
        zoom: startZoom,
        pitch: regHit && regHit.id !== 'todos' ? 58 : 38,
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
            { id: 'bg', type: 'background', paint: { 'background-color': '#06130c' } },
            { id: 'layer-google-hybrid', type: 'raster', source: 'google_hybrid', layout: { visibility: 'visible' } },
            { id: 'layer-google-sat', type: 'raster', source: 'google_sat', layout: { visibility: 'none' } },
            { id: 'layer-esri-sat', type: 'raster', source: 'esri_sat', layout: { visibility: 'none' } },
            { id: 'layer-esri-labels', type: 'raster', source: 'esri_labels', layout: { visibility: 'none' } },
            { id: 'layer-topo', type: 'raster', source: 'topo', layout: { visibility: 'none' } },
            {
              id: 'layer-waymarked',
              type: 'raster',
              source: 'waymarked',
              layout: { visibility: 'none' },
              paint: { 'raster-opacity': 0.85 }
            },
            {
              id: 'trail-routes-line',
              type: 'line',
              source: 'trail-routes',
              paint: {
                'line-color': '#fbbf24',
                'line-width': 4,
                'line-opacity': 0.94
              }
            },
            {
              id: 'osrm-route-line',
              type: 'line',
              source: 'osrm-route',
              paint: {
                'line-color': '#38bdf8',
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
                'circle-color': '#0ea5e9',
                'circle-stroke-width': 3,
                'circle-stroke-color': '#ffffff'
              }
            }
          ]
        }
      });

      mapRef.current = map;

      const hoverPopup = new Popup({
        closeButton: false,
        closeOnClick: false,
        offset: 14,
        className: 'earth-hover-popup'
      });
      hoverPopupRef.current = hoverPopup;

      const stopAutoMotion = () => {
        setOrbiting(false);
        setTourActive(false);
      };
      map.on('mousedown', stopAutoMotion);
      map.on('touchstart', stopAutoMotion);
      map.on('wheel', stopAutoMotion);

      map.on('mousemove', (ev) => {
        setTelemetry((prev) => ({
          ...prev,
          lat: Number(ev.lngLat.lat.toFixed(4)),
          lng: Number(ev.lngLat.lng.toFixed(4))
        }));
      });

      map.on('move', () => {
        const c = map.getCenter();
        setTelemetry({
          lat: Number(c.lat.toFixed(4)),
          lng: Number(c.lng.toFixed(4)),
          zoom: Number(map.getZoom().toFixed(1)),
          pitch: Math.round(map.getPitch()),
          bearing: Math.round(map.getBearing())
        });
      });

      map.on('load', () => {
        mapReadyRef.current = true;
        try {
          map.setTerrain({ source: 'terrainSource', exaggeration: 1.85 });
        } catch {
          // Graceful if terrain fails in software renderer
        }

        try {
          if (typeof map.setSky === 'function') {
            map.setSky({
              'sky-color': '#0b2538',
              'horizon-color': '#5ea383',
              'sky-horizon-blend': 0.48
            });
          }
        } catch {
          // ignore sky errors
        }

        map.getSource('trail-points')?.setData(trailsToPointsGeoJSON(allTrailsRef.current));
        map.getSource('trail-routes')?.setData(trailsToRoutesGeoJSON(allTrailsRef.current));

        if (regHit && regHit.id !== 'todos') {
          setStatusMsg(`Região em foco: ${regHit.label}`);
        } else {
          const initialBusca = searchParams.get('busca');
          if (initialBusca) {
            const match = allTrailsRef.current.find(
              (t) =>
                t.nome.toLowerCase().includes(initialBusca.toLowerCase()) ||
                t.localizacao.municipio.toLowerCase().includes(initialBusca.toLowerCase())
            );
            if (match) selectAndFlyToTrail(match);
          }
        }
      });
    } catch (err) {
      console.error('MapLibre init error:', err);
      setStatusMsg('Visualização 3D simplificada ativa');
    }

    return () => {
      if (orbitFrameRef.current) cancelAnimationFrame(orbitFrameRef.current);
      if (tourTimerRef.current) clearInterval(tourTimerRef.current);
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      hoverPopupRef.current?.remove();
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      mapReadyRef.current = false;
    };
  }, []);

  // Keep GeoJSON routes and DOM terrain-projected Markers synced
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const ptsSrc = map.getSource('trail-points');
    const rtsSrc = map.getSource('trail-routes');
    if (ptsSrc) ptsSrc.setData(trailsToPointsGeoJSON(filteredTrails));
    if (rtsSrc) rtsSrc.setData(trailsToRoutesGeoJSON(filteredTrails));

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    filteredTrails.forEach((trail) => {
      const coords = trail?.localizacao?.coordenadas?.coordinates;
      if (!coords || coords.length < 2) return;
      const lng = Number(coords[0]);
      const lat = Number(coords[1]);
      if (!Number.isFinite(lng) || !Number.isFinite(lat)) return;

      const cat = trail.categoria || 'trilha';
      const el = document.createElement('button');
      el.type = 'button';
      el.className = `earth-pin cat-${cat}${selectedTrail?._id === trail._id ? ' selected' : ''}`;
      el.setAttribute('aria-label', trail.nome);

      el.addEventListener('mouseenter', () => {
        hoverPopupRef.current
          ?.setLngLat([lng, lat])
          .setHTML(
            `<div class="earth-popup-box"><strong>${escapeHtml(trail.nome)}</strong><span>${escapeHtml(
              trail.localizacao?.municipio || 'Goiás'
            )}, GO • ${escapeHtml(trail.extensao_km || 0)} km</span></div>`
          )
          .addTo(map);
      });
      el.addEventListener('mouseleave', () => {
        hoverPopupRef.current?.remove();
      });
      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        selectAndFlyToTrail(trail);
      });

      const marker = new Marker({ element: el, anchor: 'center' }).setLngLat([lng, lat]).addTo(map);
      markersRef.current.push(marker);
    });
  }, [filteredTrails, selectedTrail]);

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
      map.setTerrain(is3D ? { source: 'terrainSource', exaggeration: 1.95 } : null);
      if (map.getLayer('layer-hillshade')) {
        map.setLayoutProperty('layer-hillshade', 'visibility', is3D ? 'visible' : 'none');
      }
      map.easeTo({ pitch: is3D ? 58 : 0, bearing: is3D ? -14 : 0, duration: 700 });
    } catch {
      // ignore
    }
  }, [is3D]);

  // Toggle Globe / Flat projection
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReadyRef.current) return;
    try {
      if (typeof map.setProjection === 'function') {
        map.setProjection({ type: isGlobe ? 'globe' : 'mercator' });
      }
    } catch {
      // ignore
    }
  }, [isGlobe]);

  // Smooth 360° Orbit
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

  // Guided 3D Aerial Tour across Goiás
  useEffect(() => {
    if (!tourActive) {
      if (tourTimerRef.current) clearInterval(tourTimerRef.current);
      return undefined;
    }

    const flyToStop = (idx) => {
      const stop = TOUR_STOPS[idx % TOUR_STOPS.length];
      setTourStep(idx % TOUR_STOPS.length);
      setStatusMsg(`Tour Aéreo (${(idx % TOUR_STOPS.length) + 1}/${TOUR_STOPS.length}): ${stop.name}`);
      mapRef.current?.flyTo({
        center: stop.center,
        zoom: stop.zoom,
        pitch: stop.pitch,
        bearing: stop.bearing,
        speed: 0.72,
        curve: 1.45,
        essential: true
      });
    };

    let idx = 0;
    flyToStop(idx);
    tourTimerRef.current = setInterval(() => {
      idx += 1;
      flyToStop(idx);
    }, 5600);

    return () => {
      if (tourTimerRef.current) clearInterval(tourTimerRef.current);
    };
  }, [tourActive]);

  const selectAndFlyToTrail = (trail) => {
    setSelectedTrail(trail);
    setCardImgMode('photo');
    setShowMapsModal(false);
    setOrbiting(false);
    setTourActive(false);
    const coords = trail?.localizacao?.coordenadas?.coordinates;
    if (coords && coords.length >= 2) {
      const [lng, lat] = coords;
      mapRef.current?.flyTo({
        center: [lng, lat],
        zoom: 13.8,
        pitch: is3D ? 64 : 0,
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
    setTourActive(false);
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
      setTourActive(false);
      setStatusMsg(`Buscando "${q}" em tempo real em Goiás...`);
      const found = await searchLiveGoiasPlaces(q);
      setLiveTrails(found);
      const localMatch = curatedTrails.find(
        (t) =>
          t.nome.toLowerCase().includes(q.toLowerCase()) ||
          t.localizacao.municipio.toLowerCase().includes(q.toLowerCase())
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
        setStatusMsg(`+${found.length} pontos carregados ao vivo (${sourcesUsed.join(' + ') || 'OSM'})`);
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
    setTourActive(false);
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
            <h2>
              <Globe size={18} strokeWidth={2} /> Goiás 3D — Trilhas
            </h2>
            <small>
              {filteredTrails.length} de {combinedTrails.length} trilhas • 246 cidades IBGE
            </small>
          </div>
          <button
            type="button"
            className="drawer-close-btn"
            onClick={() => setDrawerOpen(false)}
            title="Recolher painel"
            aria-label="Recolher painel"
          >
            <ChevronLeft size={17} />
          </button>
        </div>

        {/* Easy Search */}
        <div className="earth-search-box">
          <div className="earth-search-input-wrap">
            <Search size={15} />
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

        {/* 1-Click Category Filter (Lucide Icons — Zero Bugged Emojis) */}
        <div className="earth-cat-chips">
          {CATEGORIES.map((c) => (
            <button
              key={c.id || 'all'}
              type="button"
              className={`earth-chip ${categoryFilter === c.id ? 'active' : ''}`}
              onClick={() => setCategoryFilter(c.id)}
            >
              {c.id && <CategoryIcon category={c.id} size={13} />}
              <span>{c.label}</span>
            </button>
          ))}
        </div>

        {/* Region Quick Jump + Aerial Tour Button */}
        <div className="earth-region-row">
          <label htmlFor="earth-region-select">Região:</label>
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
                <div className="earth-thumb-wrap">
                  <img
                    src={trail.fotos?.[0] || trail.foto_satelite}
                    alt={trail.nome}
                    className="earth-item-thumb"
                    loading="lazy"
                  />
                  {!trail.foto_verificada && (
                    <span className="earth-sat-tag" title="Imagem aérea de satélite real da coordenada">
                      SAT
                    </span>
                  )}
                </div>
                <div className="earth-item-info">
                  <strong>{trail.nome}</strong>
                  <span className="earth-item-loc">
                    <MapPin size={12} /> {trail.localizacao?.municipio}
                  </span>
                  <div className="earth-item-meta">
                    <span>
                      <Footprints size={11} /> {trail.extensao_km}km
                    </span>
                    <span>• {formatDifficulty(trail.dificuldade)}</span>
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
          <ChevronRight size={16} />
          <span>Trilhas ({filteredTrails.length})</span>
        </button>
      )}

      {/* Right Google Earth Controls Dock */}
      <div className="earth-right-dock">
        <button
          type="button"
          className={`dock-btn ${tourActive ? 'active-orange' : ''}`}
          onClick={() => {
            setOrbiting(false);
            setTourActive((prev) => !prev);
          }}
          title="Sobrevoar automaticamente as principais maravilhas de Goiás"
        >
          <Plane size={15} />
          <span>{tourActive ? `Parar Tour (${tourStep + 1}/${TOUR_STOPS.length})` : 'Tour Aéreo 3D'}</span>
        </button>

        <button
          type="button"
          className={`dock-btn ${is3D ? 'active' : ''}`}
          onClick={() => setIs3D((prev) => !prev)}
          title="Alternar relevo 3D Google Earth / 2D plano"
        >
          <strong className="mono">{is3D ? '3D' : '2D'}</strong>
          <span>{is3D ? 'Relevo 3D' : 'Mapa 2D'}</span>
        </button>

        <button
          type="button"
          className={`dock-btn ${isGlobe ? 'active' : ''}`}
          onClick={() => setIsGlobe((prev) => !prev)}
          title="Alternar projeção Globo / Plano"
        >
          <Globe size={15} />
          <span>{isGlobe ? 'Globo' : 'Plano'}</span>
        </button>

        <button
          type="button"
          className={`dock-btn ${orbiting ? 'active-orange' : ''}`}
          onClick={() => {
            setTourActive(false);
            setOrbiting((prev) => !prev);
          }}
          title="Girar câmera 360 graus ao redor da vista"
        >
          <RotateCw size={15} className={orbiting ? 'spin-slow' : ''} />
          <span>{orbiting ? 'Parar 360°' : 'Girar 360°'}</span>
        </button>

        <button
          type="button"
          className={`dock-btn ${showLayersMenu ? 'active' : ''}`}
          onClick={() => setShowLayersMenu((prev) => !prev)}
          title="Escolher camada de Satélite ou Topo"
        >
          <Layers size={15} />
          <span>Camadas</span>
        </button>

        <button type="button" className="dock-btn" onClick={handleLocateMe} title="Ir para sua localização">
          <LocateFixed size={15} />
          <span>Onde Estou</span>
        </button>

        <button
          type="button"
          className="dock-btn"
          onClick={handleScanBounds}
          disabled={scanningLive}
          title="Buscar trilhas e cachoeiras OSM nesta tela"
        >
          <RefreshCw size={15} className={scanningLive ? 'spin-slow' : ''} />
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
            onClick={() => mapRef.current?.easeTo({ bearing: 0, pitch: is3D ? 48 : 0 })}
            title="Alinhar ao Norte"
          >
            <Compass size={16} />
          </button>
        </div>
      </div>

      {/* Layers Switcher Popover */}
      {showLayersMenu && (
        <div className="earth-layers-popover">
          <h4>
            <Satellite size={15} /> Camadas Google Earth &amp; Satélite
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
            aria-label="Fechar ficha"
          >
            <X size={15} />
          </button>

          <div className="knowledge-media">
            <img src={cardImg} alt={selectedTrail.nome} />
            <span className="knowledge-source-badge">
              {cardImgMode === 'satellite' || !selectedTrail.foto_verificada ? (
                <>
                  <Satellite size={12} /> Satélite Real HD
                </>
              ) : (
                <>
                  <Camera size={12} /> Foto Real do Local
                </>
              )}
            </span>
            <div className="knowledge-media-toggle">
              {selectedTrail.foto_verificada && (
                <button
                  type="button"
                  className={cardImgMode === 'photo' ? 'active' : ''}
                  onClick={() => setCardImgMode('photo')}
                >
                  <Camera size={12} /> Foto Real
                </button>
              )}
              <button
                type="button"
                className={cardImgMode === 'satellite' || !selectedTrail.foto_verificada ? 'active' : ''}
                onClick={() => setCardImgMode('satellite')}
              >
                <Satellite size={12} /> Satélite HD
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
              <span>
                <Footprints size={13} /> {selectedTrail.extensao_km} km
              </span>
              <span>
                <Mountain size={13} /> {selectedTrail.desnivel_metros}m
              </span>
              <span>
                <Timer size={13} /> {selectedTrail.tempo_estimado_horas}h
              </span>
              <span>
                <Zap size={13} /> {formatDifficulty(selectedTrail.dificuldade)}
              </span>
            </div>

            <div className="knowledge-actions">
              <Link to={`/trilhas/${selectedTrail._id}`} className="k-btn primary">
                <BookOpen size={13} /> Guia Completo
              </Link>
              {selLat != null && selLng != null && (
                <>
                  <button
                    type="button"
                    className="k-btn earth"
                    onClick={() => setShowMapsModal(true)}
                  >
                    <Satellite size={13} /> Google Satélite
                  </button>
                  <a
                    href={getGoogleEarthUrl(selLat, selLng)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="k-btn neutral"
                  >
                    <ExternalLink size={13} /> Earth 3D
                  </a>
                  <a
                    href={getGoogleMapsDirUrl(selLat, selLng)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="k-btn neutral"
                  >
                    <Navigation size={13} /> Chegar
                  </a>
                </>
              )}
              <button
                type="button"
                className="k-btn neutral"
                onClick={() => handleTraceOSRM(selectedTrail)}
              >
                <Route size={13} /> Rota a Pé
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
                <Download size={13} /> GPX
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Embedded Google Maps Satellite + Street View Modal */}
      {showMapsModal && selectedTrail && selLat != null && selLng != null && (
        <div className="earth-modal-backdrop" onClick={() => setShowMapsModal(false)}>
          <div className="earth-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="earth-modal-head">
              <div>
                <strong>{selectedTrail.nome}</strong>
                <small className="mono">
                  {selLat.toFixed(5)}, {selLng.toFixed(5)} • {selectedTrail.localizacao?.municipio}, GO
                </small>
              </div>
              <div className="earth-modal-links">
                <a
                  href={getGoogleStreetViewUrl(selLat, selLng)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="k-btn primary"
                >
                  <ExternalLink size={13} /> Street View 360°
                </a>
                <a
                  href={getGoogleEarthUrl(selLat, selLng)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="k-btn earth"
                >
                  <Globe size={13} /> Abrir no Google Earth
                </a>
                <button type="button" className="earth-modal-close" onClick={() => setShowMapsModal(false)}>
                  <X size={16} />
                </button>
              </div>
            </div>
            <iframe
              title={`Google Maps Satélite — ${selectedTrail.nome}`}
              src={getGoogleMapsEmbedUrl(selLat, selLng, 'k', 16)}
              className="earth-modal-iframe"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      )}

      {/* Bottom Live Telemetry & Google Earth Status Bar */}
      <div className={`earth-status-hud ${drawerOpen ? 'shifted' : ''} ${selectedTrail ? 'with-card' : ''}`}>
        <div className="earth-pill">
          <span className="earth-dot"></span>
          <span>{statusMsg}</span>
        </div>
        <div className="earth-pill mono">
          <span>
            {telemetry.lat.toFixed(4)}, {telemetry.lng.toFixed(4)} • Z{telemetry.zoom} • {telemetry.pitch}°
          </span>
        </div>
        {weather && (
          <div className="earth-pill">
            <CloudSun size={14} />
            <span>
              {weather.tempC}°C • {weather.humidity}% UR • {weather.conditionPt}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default Explore;
