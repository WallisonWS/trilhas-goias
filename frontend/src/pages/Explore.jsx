import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Map as MapLibreMap, Marker, Popup, setWorkerUrl } from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';
import {
  AlertTriangle,
  BedDouble,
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
  Maximize2,
  Minimize2,
  Moon,
  Mountain,
  Navigation,
  Plane,
  RefreshCw,
  RotateCw,
  Route,
  Satellite,
  Search,
  Sliders,
  Star,
  Sun,
  Sunset,
  Timer,
  X,
  Zap
} from 'lucide-react';
import CategoryIcon, { CATEGORY_LABELS, formatDifficulty } from '../components/CategoryIcon';
import AmbientSoundToggle from '../components/AmbientSoundToggle';
import { trailAPI } from '../services/api';
import { BRAZIL_PHOTOS, BRAZIL_STATES, GOIAS_TRAILS, REAL_PHOTOS, buildGPXXml, triggerGPXDownload } from '../data/goiasTrailsData';
import { getStaysForTrail } from '../data/goiasStaysData';
import { fetchLiveInmetAlerts } from '../services/liveFeedAPI';
import {
  GOIAS_REGIONS,
  TERRARIUM_DEM_TILES,
  WAYMARKED_HIKING_OVERLAY,
  detectUserLocationLive,
  discoverLiveTrailsInBounds,
  fetchFootRouteOSRM,
  fetchRealTrailGeometryOSM,
  fetchRealtimeElevationProfile,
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

const SKY_PRESETS = {
  day: {
    label: 'Dia',
    sky: {
      'sky-color': '#1b6ca8',
      'horizon-color': '#c7e5d8',
      'sky-horizon-blend': 0.56,
      'fog-color': '#b8dcd0',
      'fog-ground-blend': 0.42,
      'atmosphere-blend': 0.85
    }
  },
  sunset: {
    label: 'Pôr do Sol',
    sky: {
      'sky-color': '#141a38',
      'horizon-color': '#e27d5f',
      'sky-horizon-blend': 0.62,
      'fog-color': '#c8735b',
      'fog-ground-blend': 0.36,
      'atmosphere-blend': 0.86
    }
  },
  night: {
    label: 'Noite',
    sky: {
      'sky-color': '#020612',
      'horizon-color': '#0d253f',
      'sky-horizon-blend': 0.48,
      'fog-color': '#091b2e',
      'fog-ground-blend': 0.4,
      'atmosphere-blend': 0.8
    }
  }
};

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
    name: 'Salto Corumbá — 7 Quedas e Gruta (GO)',
    city: 'Corumbá de Goiás, GO • 980m',
    note: 'Queda principal de 50m no Rio Corumbá com gruta natural e poços cristalinos.',
    photo: REAL_PHOTOS.corumba,
    trailId: 'salto-corumba',
    center: [-48.7798, -15.8697],
    zoom: 13.6,
    pitch: 65,
    bearing: -24
  },
  {
    name: 'Chapada dos Veadeiros — Saltos 120m (GO)',
    city: 'Alto Paraíso / São Jorge, GO • 1.250m',
    note: 'Cânions do Rio Preto e duas das quedas mais cinematográficas do Cerrado.',
    photo: REAL_PHOTOS.salto120,
    trailId: 'trilha-dos-saltos',
    center: [-47.8261, -14.1672],
    zoom: 12.6,
    pitch: 66,
    bearing: -28
  },
  {
    name: 'Chapada Diamantina — Morro do Pai Inácio (BA)',
    city: 'Palmeiras, BA • 1.120m',
    note: 'Platô emblemático da Bahia cercado por morros tabulares e a Cachoeira da Fumaça (340m).',
    photo: BRAZIL_PHOTOS.diamantinaPaiInacio,
    trailId: 'morro-pai-inacio-ba',
    center: [-41.4728, -12.4586],
    zoom: 12.4,
    pitch: 64,
    bearing: 28
  },
  {
    name: "Serra da Canastra — Casca d'Anta 186m (MG)",
    city: 'São Roque de Minas, MG • 1.320m',
    note: 'Primeira grande queda do Rio São Francisco em paredões monumentais de quartzito.',
    photo: BRAZIL_PHOTOS.cascaDantaMG,
    trailId: 'cachoeira-casca-danta-mg',
    center: [-46.5236, -20.3086],
    zoom: 12.8,
    pitch: 64,
    bearing: -22
  },
  {
    name: 'Pedra da Gávea & Serra dos Órgãos (RJ)',
    city: 'Rio de Janeiro / Teresópolis, RJ • 844m',
    note: 'Montanhas graníticas sobre o oceano Atlântico e os picos da Serra dos Órgãos.',
    photo: BRAZIL_PHOTOS.pedraGaveaRJ,
    trailId: 'pedra-da-gavea-rj',
    center: [-43.2845, -22.9978],
    zoom: 13.0,
    pitch: 66,
    bearing: 36
  },
  {
    name: 'Cânion Itaimbezinho — Aparados da Serra (RS/SC)',
    city: 'Cambará do Sul, RS • 1.020m',
    note: 'Paredões verticais de basalto com 720 metros de profundidade e cascatas aéreas.',
    photo: BRAZIL_PHOTOS.itaimbezinhoRS,
    trailId: 'canion-itaimbezinho-cambara-rs',
    center: [-50.0836, -29.1672],
    zoom: 12.8,
    pitch: 65,
    bearing: -30
  },
  {
    name: 'Cataratas do Iguaçu — Garganta do Diabo (PR)',
    city: 'Foz do Iguaçu, PR • 185m',
    note: '275 quedas colossais no maior conjunto de cataratas da Terra.',
    photo: BRAZIL_PHOTOS.cataratasIguacu,
    trailId: 'cataratas-do-iguacu-trilha-pr',
    center: [-54.4367, -25.6953],
    zoom: 13.4,
    pitch: 60,
    bearing: 25
  },
  {
    name: 'Jalapão — Dunas & Fervedouros (TO)',
    city: 'Mateiros, TO • 480m',
    note: 'Nascentes de água cristalina onde você flutua, serras e dunas douradas.',
    photo: BRAZIL_PHOTOS.jalapaoTO,
    trailId: 'jalapao-fervedouros-dunas-to',
    center: [-46.6319, -10.5625],
    zoom: 11.4,
    pitch: 58,
    bearing: -15
  },
  {
    name: 'Lençóis Maranhenses — Dunas & Lagoas (MA)',
    city: 'Barreirinhas, MA • 30m',
    note: 'Imensidão de dunas brancas e centenas de lagoas azul-turquesa no Maranhão.',
    photo: BRAZIL_PHOTOS.lencoisMA,
    trailId: 'lencois-maranhenses-travessia-ma',
    center: [-43.1128, -2.5481],
    zoom: 11.6,
    pitch: 56,
    bearing: 20
  },
  {
    name: 'Monte Roraima — Tepui 2.810m (RR)',
    city: 'Uiramutã, RR • 2.810m',
    note: 'Platô pré-cambriano perdido acima das nuvens amazônicas na tríplice fronteira.',
    photo: BRAZIL_PHOTOS.monteRoraima,
    trailId: 'monte-roraima-tepui-rr',
    center: [-60.7625, 5.1433],
    zoom: 11.8,
    pitch: 64,
    bearing: -32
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
          municipio: t.localizacao?.municipio || 'Brasil',
          estado: t.localizacao?.estado || 'GO',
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

function ElevationMiniSparkline({ profile }) {
  if (!profile?.points?.length) return null;
  const pts = profile.points;
  const min = profile.minElevation;
  const max = Math.max(profile.maxElevation, min + 10);
  const w = 280;
  const h = 44;
  const coords = pts.map((p, idx) => {
    const x = (idx / Math.max(pts.length - 1, 1)) * w;
    const y = h - 4 - ((p.elevation - min) / (max - min)) * (h - 10);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const lineD = `M ${coords.join(' L ')}`;
  const areaD = `${lineD} L ${w},${h} L 0,${h} Z`;

  return (
    <div className="knowledge-sparkline">
      <div className="sparkline-meta">
        <span>Perfil DEM</span>
        <span className="mono">
          {min}m → {max}m (+{profile.gain}m)
        </span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="sparkline-svg" aria-hidden="true">
        <defs>
          <linearGradient id="earthSparkGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#34d399" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#34d399" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <path d={areaD} fill="url(#earthSparkGrad)" />
        <path d={lineD} fill="none" stroke="#34d399" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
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
  const markerElementsRef = useRef(new Map());
  const lastTelemetryRef = useRef(0);
  const allTrailsRef = useRef(GOIAS_TRAILS);

  const [curatedTrails, setCuratedTrails] = useState(GOIAS_TRAILS);
  const [liveTrails, setLiveTrails] = useState([]);
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('busca') || '');
  const [categoryFilter, setCategoryFilter] = useState(() => searchParams.get('categoria') || '');
  const [stateFilter, setStateFilter] = useState(() => searchParams.get('uf') || '');
  const [activeRegion, setActiveRegion] = useState(() => searchParams.get('regiao') || 'todos');

  // Mobile opens with full unobstructed 3D Earth; desktop opens with left drawer
  const [drawerOpen, setDrawerOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth > 900 : true
  );
  const [cinemaMode, setCinemaMode] = useState(false);
  const [showLayersMenu, setShowLayersMenu] = useState(false);
  const [activeBasemap, setActiveBasemap] = useState('google_hybrid');
  const [showWaymarked, setShowWaymarked] = useState(false);
  const [is3D, setIs3D] = useState(true);
  const [terrainExaggeration, setTerrainExaggeration] = useState(1.9);
  const [skyMode, setSkyMode] = useState('sunset');
  const [isGlobe, setIsGlobe] = useState(false);
  const [orbiting, setOrbiting] = useState(false);
  const [tourActive, setTourActive] = useState(false);
  const [tourStep, setTourStep] = useState(0);

  const [selectedTrail, setSelectedTrail] = useState(null);
  const [selectedElevation, setSelectedElevation] = useState(null);
  const [cardImgMode, setCardImgMode] = useState('photo');
  const [showMapsModal, setShowMapsModal] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [weather, setWeather] = useState(null);
  const [inmetAlerts, setInmetAlerts] = useState([]);
  const [osrmRoute, setOsrmRoute] = useState(null);
  const [searchingLive, setSearchingLive] = useState(false);
  const [scanningLive, setScanningLive] = useState(false);
  const [telemetry, setTelemetry] = useState({ lat: -14.8, lng: -51.9, zoom: 4.4, pitch: 40, bearing: -4 });
  const [statusMsg, setStatusMsg] = useState('Trilhas Brasil Earth 3D HD • Relevo Sombreado + 27 Estados');

  useEffect(() => {
    trailAPI
      .getAll()
      .then((res) => setCuratedTrails(res.data?.data || GOIAS_TRAILS))
      .catch(() => {});

    detectUserLocationLive()
      .then((loc) => setUserLocation(loc))
      .catch(() => {});

    fetchRealtimeWeather(-15.8697, -48.7798)
      .then((w) => setWeather(w))
      .catch(() => {});

    fetchLiveInmetAlerts()
      .then((list) => setInmetAlerts(list || []))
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
    if (stateFilter) {
      list = list.filter((t) => (t.localizacao?.estado || 'GO') === stateFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (t) =>
          t.nome?.toLowerCase().includes(q) ||
          t.localizacao?.municipio?.toLowerCase().includes(q) ||
          t.localizacao?.estado?.toLowerCase().includes(q) ||
          t.localizacao?.regiao?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [combinedTrails, categoryFilter, stateFilter, searchQuery]);

  useEffect(() => {
    allTrailsRef.current = combinedTrails;
  }, [combinedTrails]);

  // Resize MapLibre cleanly when entering/exiting Cinema Mode
  useEffect(() => {
    const t = setTimeout(() => {
      mapRef.current?.resize();
    }, 60);
    return () => clearTimeout(t);
  }, [cinemaMode]);

  // Fetch Copernicus DEM sparkline whenever a trail is selected
  useEffect(() => {
    if (!selectedTrail) {
      setSelectedElevation(null);
      return;
    }
    let cancelled = false;
    const coords = selectedTrail.localizacao?.coordenadas?.coordinates;
    const pts =
      selectedTrail.rota?.length > 1
        ? selectedTrail.rota
        : coords
          ? [[coords[1], coords[0]]]
          : [[-15.8697, -48.7798]];

    fetchRealtimeElevationProfile(pts, selectedTrail.desnivel_metros || 160, selectedTrail.extensao_km || 5)
      .then((prof) => {
        if (!cancelled) setSelectedElevation(prof);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [selectedTrail]);

  // Initialize MapLibre GL JS v6 3D Earth Studio
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return undefined;

    let map;
    try {
      const initialRegionId = searchParams.get('regiao');
      const regHit = initialRegionId ? GOIAS_REGIONS.find((r) => r.id === initialRegionId) : null;
      const startCenter = regHit ? [regHit.center[1], regHit.center[0]] : [-50.8, -15.2];
      const startZoom = regHit && regHit.id !== 'todos' ? regHit.zoom : 4.4;

      map = new MapLibreMap({
        container: mapContainerRef.current,
        center: startCenter,
        zoom: startZoom,
        minZoom: 3.4,
        maxZoom: 17.5,
        pitch: regHit && regHit.id !== 'todos' ? 44 : 36,
        bearing: -5,
        maxPitch: 80,
        antialias: true,
        style: {
          version: 8,
          sources: {
            google_hybrid: {
              type: 'raster',
              tiles: [
                'https://mt0.google.com/vt/lyrs=y&scale=2&x={x}&y={y}&z={z}',
                'https://mt1.google.com/vt/lyrs=y&scale=2&x={x}&y={y}&z={z}',
                'https://mt2.google.com/vt/lyrs=y&scale=2&x={x}&y={y}&z={z}',
                'https://mt3.google.com/vt/lyrs=y&scale=2&x={x}&y={y}&z={z}'
              ],
              tileSize: 256,
              maxzoom: 17,
              attribution: '&copy; Google Earth / Maps HD'
            },
            google_sat: {
              type: 'raster',
              tiles: [
                'https://mt0.google.com/vt/lyrs=s&scale=2&x={x}&y={y}&z={z}',
                'https://mt1.google.com/vt/lyrs=s&scale=2&x={x}&y={y}&z={z}',
                'https://mt2.google.com/vt/lyrs=s&scale=2&x={x}&y={y}&z={z}',
                'https://mt3.google.com/vt/lyrs=s&scale=2&x={x}&y={y}&z={z}'
              ],
              tileSize: 256,
              maxzoom: 17,
              attribution: '&copy; Google Satellite HD'
            },
            esri_sat: {
              type: 'raster',
              tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
              tileSize: 256,
              maxzoom: 16,
              attribution: '&copy; Esri Maxar HD'
            },
            esri_labels: {
              type: 'raster',
              tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}'],
              tileSize: 256,
              maxzoom: 16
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
              maxzoom: 12
            },
            hillshadeDemSource: {
              type: 'raster-dem',
              tiles: TERRARIUM_DEM_TILES,
              encoding: 'terrarium',
              tileSize: 256,
              maxzoom: 11
            },
            'trail-routes': {
              type: 'geojson',
              data: trailsToRoutesGeoJSON(allTrailsRef.current)
            },
            'selected-trail-route': {
              type: 'geojson',
              data: { type: 'FeatureCollection', features: [] }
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
            {
              id: 'layer-google-hybrid',
              type: 'raster',
              source: 'google_hybrid',
              layout: { visibility: 'visible' },
              paint: {
                'raster-saturation': 0.14,
                'raster-contrast': 0.08,
                'raster-brightness-min': 0.03
              }
            },
            {
              id: 'layer-google-sat',
              type: 'raster',
              source: 'google_sat',
              layout: { visibility: 'none' },
              paint: {
                'raster-saturation': 0.14,
                'raster-contrast': 0.08,
                'raster-brightness-min': 0.03
              }
            },
            {
              id: 'layer-esri-sat',
              type: 'raster',
              source: 'esri_sat',
              layout: { visibility: 'none' },
              paint: {
                'raster-saturation': 0.12,
                'raster-contrast': 0.07,
                'raster-brightness-min': 0.02
              }
            },
            { id: 'layer-esri-labels', type: 'raster', source: 'esri_labels', layout: { visibility: 'none' } },
            { id: 'layer-topo', type: 'raster', source: 'topo', layout: { visibility: 'none' } },
            {
              id: 'layer-hillshade',
              type: 'hillshade',
              source: 'hillshadeDemSource',
              paint: {
                'hillshade-exaggeration': 0.38,
                'hillshade-shadow-color': '#03120b',
                'hillshade-highlight-color': '#fef3c7',
                'hillshade-accent-color': '#064e3b'
              }
            },
            {
              id: 'layer-waymarked',
              type: 'raster',
              source: 'waymarked',
              layout: { visibility: 'none' },
              paint: { 'raster-opacity': 0.85 }
            },
            {
              id: 'trail-routes-casing',
              type: 'line',
              source: 'trail-routes',
              layout: { 'line-cap': 'round', 'line-join': 'round' },
              paint: {
                'line-color': '#04120b',
                'line-width': 6.5,
                'line-opacity': 0.55
              }
            },
            {
              id: 'trail-routes-line',
              type: 'line',
              source: 'trail-routes',
              layout: { 'line-cap': 'round', 'line-join': 'round' },
              paint: {
                'line-color': '#fbbf24',
                'line-width': 3.6,
                'line-opacity': 0.94
              }
            },
            {
              id: 'selected-trail-glow',
              type: 'line',
              source: 'selected-trail-route',
              layout: { 'line-cap': 'round', 'line-join': 'round' },
              paint: {
                'line-color': '#34d399',
                'line-width': 10,
                'line-blur': 4,
                'line-opacity': 0.52
              }
            },
            {
              id: 'selected-trail-core',
              type: 'line',
              source: 'selected-trail-route',
              layout: { 'line-cap': 'round', 'line-join': 'round' },
              paint: {
                'line-color': '#a7f3d0',
                'line-width': 4.5,
                'line-opacity': 1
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
        const now = performance.now();
        if (now - lastTelemetryRef.current < 140) return;
        lastTelemetryRef.current = now;
        setTelemetry((prev) => ({
          ...prev,
          lat: Number(ev.lngLat.lat.toFixed(4)),
          lng: Number(ev.lngLat.lng.toFixed(4))
        }));
      });

      const syncCameraTelemetry = (force = false) => {
        const now = performance.now();
        if (!force && now - lastTelemetryRef.current < 140) return;
        lastTelemetryRef.current = now;
        const c = map.getCenter();
        setTelemetry({
          lat: Number(c.lat.toFixed(4)),
          lng: Number(c.lng.toFixed(4)),
          zoom: Number(map.getZoom().toFixed(1)),
          pitch: Math.round(map.getPitch()),
          bearing: Math.round(map.getBearing())
        });
      };

      map.on('move', () => syncCameraTelemetry(false));
      map.on('moveend', () => syncCameraTelemetry(true));

      map.on('load', () => {
        mapReadyRef.current = true;
        try {
          map.setTerrain({ source: 'terrainSource', exaggeration: 1.9 });
        } catch {
          // Graceful if terrain fails in software renderer
        }

        try {
          if (typeof map.setSky === 'function') {
            map.setSky(SKY_PRESETS.sunset.sky);
          }
        } catch {
          // ignore sky errors
        }

        map.getSource('trail-points')?.setData(trailsToPointsGeoJSON(allTrailsRef.current));
        map.getSource('trail-routes')?.setData(trailsToRoutesGeoJSON(allTrailsRef.current));

        if (regHit && regHit.id !== 'todos') {
          setStatusMsg(`Região em foco: ${regHit.label}`);
          if (regHit.id === 'corumba') {
            const salto = allTrailsRef.current.find((t) => t._id === 'salto-corumba');
            if (salto) setSelectedTrail(salto);
          }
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

  // Keep GeoJSON routes and DOM terrain-projected Markers synced (rebuild ONLY when filter changes)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const ptsSrc = map.getSource('trail-points');
    const rtsSrc = map.getSource('trail-routes');
    if (ptsSrc) ptsSrc.setData(trailsToPointsGeoJSON(filteredTrails));
    if (rtsSrc) rtsSrc.setData(trailsToRoutesGeoJSON(filteredTrails));

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];
    markerElementsRef.current.clear();

    filteredTrails.forEach((trail) => {
      const coords = trail?.localizacao?.coordenadas?.coordinates;
      if (!coords || coords.length < 2) return;
      const lng = Number(coords[0]);
      const lat = Number(coords[1]);
      if (!Number.isFinite(lng) || !Number.isFinite(lat)) return;

      const cat = trail.categoria || 'trilha';
      const el = document.createElement('button');
      el.type = 'button';
      el.className = `earth-pin cat-${cat}`;
      el.setAttribute('aria-label', trail.nome);

      el.addEventListener('mouseenter', () => {
        hoverPopupRef.current
          ?.setLngLat([lng, lat])
          .setHTML(
            `<div class="earth-popup-box"><strong>${escapeHtml(trail.nome)}</strong><span>${escapeHtml(
              trail.localizacao?.municipio || 'Brasil'
            )}, ${escapeHtml(trail.localizacao?.estado || 'GO')} • ★ ${escapeHtml(
              Number(trail.estatisticas?.media_avaliacoes || 4.8).toFixed(1)
            )} • ${escapeHtml(trail.extensao_km || 0)} km</span></div>`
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
      markerElementsRef.current.set(trail._id, el);
    });
  }, [filteredTrails]);

  // Toggle selected pin class & luminous 3D route glow in O(1) without destroying 228 markers;
  // also dynamically load REAL surveyed OpenStreetMap footpaths around the selected trail!
  useEffect(() => {
    markerElementsRef.current.forEach((el, tid) => {
      el.classList.toggle('selected', selectedTrail?._id === tid);
    });
    let cancelled = false;
    const map = mapRef.current;
    const selSrc = map?.getSource('selected-trail-route');
    if (!selSrc) return undefined;

    if (selectedTrail && Array.isArray(selectedTrail.rota) && selectedTrail.rota.length >= 10) {
      selSrc.setData(trailsToRoutesGeoJSON([selectedTrail]));
      return undefined;
    }

    selSrc.setData({ type: 'FeatureCollection', features: [] });
    const coords = selectedTrail?.localizacao?.coordenadas?.coordinates;
    if (selectedTrail && coords && Number.isFinite(coords[1]) && Number.isFinite(coords[0])) {
      fetchRealTrailGeometryOSM(coords[1], coords[0], 1800)
        .then((paths) => {
          if (cancelled || !paths?.length) return;
          const liveSrc = mapRef.current?.getSource('selected-trail-route');
          if (!liveSrc) return;
          liveSrc.setData({
            type: 'FeatureCollection',
            features: paths.map((p) => ({
              type: 'Feature',
              properties: { id: p.id, nome: p.name },
              geometry: {
                type: 'LineString',
                coordinates: p.points.map(([lt, lg]) => [lg, lt])
              }
            }))
          });
        })
        .catch(() => {});
    }

    return () => {
      cancelled = true;
    };
  }, [selectedTrail, filteredTrails]);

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

  // Toggle 3D Terrain, Exaggeration & Pitch
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReadyRef.current) return;
    try {
      map.setTerrain(is3D ? { source: 'terrainSource', exaggeration: terrainExaggeration } : null);
      map.easeTo({ pitch: is3D ? 58 : 0, bearing: is3D ? -14 : 0, duration: 650 });
    } catch {
      // ignore
    }
  }, [is3D, terrainExaggeration]);

  // Update 3D Sky Atmosphere
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReadyRef.current) return;
    try {
      if (typeof map.setSky === 'function') {
        map.setSky(SKY_PRESETS[skyMode]?.sky || SKY_PRESETS.sunset.sky);
      }
    } catch {
      // ignore
    }
  }, [skyMode]);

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

  // Guided 3D Aerial Tour across Goiás (with Salto Corumbá!)
  const jumpToTourStop = (idx) => {
    const safeIdx = ((idx % TOUR_STOPS.length) + TOUR_STOPS.length) % TOUR_STOPS.length;
    const stop = TOUR_STOPS[safeIdx];
    setTourStep(safeIdx);
    setStatusMsg(`Tour Aéreo (${safeIdx + 1}/${TOUR_STOPS.length}): ${stop.name}`);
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

  useEffect(() => {
    if (!tourActive) {
      if (tourTimerRef.current) clearInterval(tourTimerRef.current);
      return undefined;
    }

    let idx = 0;
    jumpToTourStop(idx);
    tourTimerRef.current = setInterval(() => {
      idx += 1;
      jumpToTourStop(idx);
    }, 6200);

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
    if (typeof window !== 'undefined' && window.innerWidth <= 900) {
      setDrawerOpen(false);
    }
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
      zoom: region.zoom,
      pitch: region.id === 'todos' ? (is3D ? 36 : 0) : is3D ? 56 : 0,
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
      setStatusMsg(`Buscando "${q}" em tempo real no Brasil...`);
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

  const handleFlyTrailRoute = (trail) => {
    const map = mapRef.current;
    if (!map || !trail) return;
    const pts =
      Array.isArray(trail.rota) && trail.rota.length > 1
        ? trail.rota
        : trail.localizacao?.coordenadas?.coordinates
          ? [[trail.localizacao.coordenadas.coordinates[1], trail.localizacao.coordenadas.coordinates[0]]]
          : [];
    if (!pts.length) return;

    setOrbiting(false);
    setTourActive(false);
    setStatusMsg(`Sobrevoo 3D pela rota: ${trail.nome}`);
    const end = pts[pts.length - 1];
    const start = pts[0];
    map.flyTo({
      center: [start[1], start[0]],
      zoom: 14.2,
      pitch: 62,
      bearing: -30,
      speed: 1.0,
      essential: true
    });
    setTimeout(() => {
      mapRef.current?.flyTo({
        center: [end[1], end[0]],
        zoom: 14.6,
        pitch: 66,
        bearing: 42,
        speed: 0.45,
        curve: 1.3,
        essential: true
      });
    }, 1500);
  };

  const cycleSkyMode = () => {
    const order = ['day', 'sunset', 'night'];
    const next = order[(order.indexOf(skyMode) + 1) % order.length];
    setSkyMode(next);
    setStatusMsg(`Atmosfera 3D: ${SKY_PRESETS[next].label}`);
  };

  const selectedCoords = selectedTrail?.localizacao?.coordenadas?.coordinates;
  const selLat = selectedCoords?.[1];
  const selLng = selectedCoords?.[0];
  const cardImg =
    selectedTrail &&
    (cardImgMode === 'satellite'
      ? selectedTrail.foto_satelite || selectedTrail.fotos?.[0]
      : selectedTrail.fotos?.[0] || selectedTrail.foto_satelite);
  const nearestStay = useMemo(() => (selectedTrail ? getStaysForTrail(selectedTrail)[0] : null), [selectedTrail]);
  const activeTourStop = TOUR_STOPS[tourStep];

  return (
    <div className={`earth-explore-page ${cinemaMode ? 'cinema-mode' : ''}`}>
      {/* WebGL 3D Google Earth Container */}
      <div ref={mapContainerRef} className="earth-map-canvas" />

      {/* Cinema Mode Floating Exit Pill */}
      {cinemaMode && (
        <button
          type="button"
          className="cinema-exit-pill"
          onClick={() => setCinemaMode(false)}
        >
          <Minimize2 size={15} /> Sair do Modo Cinema
        </button>
      )}

      {/* Mobile Floating Top Search + Swipeable UF & Category Chips */}
      {!cinemaMode && (
        <div className="earth-mobile-top">
          <div className="earth-mobile-search-row">
            <div className="earth-search-input-wrap">
              <Search size={15} />
              <input
                type="text"
                placeholder="Buscar cachoeira, Salto Corumbá, cidade..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleLiveSearch()}
              />
            </div>
            <select
              className="earth-mobile-uf-select"
              aria-label="Filtrar estado"
              value={stateFilter}
              onChange={(e) => {
                const uf = e.target.value;
                setStateFilter(uf);
                if (uf) {
                  const first = combinedTrails.find((t) => (t.localizacao?.estado || 'GO') === uf);
                  if (first?.localizacao?.coordenadas?.coordinates) {
                    const [lng, lat] = first.localizacao.coordenadas.coordinates;
                    mapRef.current?.flyTo({ center: [lng, lat], zoom: 7.4, pitch: is3D ? 44 : 0, speed: 1.1 });
                  }
                } else {
                  mapRef.current?.flyTo({ center: [-50.8, -15.2], zoom: 4.3, pitch: is3D ? 36 : 0, speed: 1.0 });
                }
              }}
            >
              <option value="">BR</option>
              {BRAZIL_STATES.map((st) => (
                <option key={`muf-${st.uf}`} value={st.uf}>
                  {st.uf}
                </option>
              ))}
            </select>
            <button type="button" className="earth-search-btn" onClick={handleLiveSearch} disabled={searchingLive}>
              {searchingLive ? '...' : 'Ir'}
            </button>
          </div>
          <div className="earth-mobile-chips">
            {CATEGORIES.map((c) => (
              <button
                key={`mob-${c.id || 'all'}`}
                type="button"
                className={`earth-chip ${categoryFilter === c.id ? 'active' : ''}`}
                onClick={() => setCategoryFilter(c.id)}
              >
                {c.id && <CategoryIcon category={c.id} size={13} />}
                <span>{c.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Left Intuitive Drawer (Desktop) / Swipeable Bottom Sheet (Mobile) */}
      {!cinemaMode && (
        <aside className={`earth-drawer ${drawerOpen ? 'open' : 'collapsed'}`}>
          <div className="mobile-sheet-handle" onClick={() => setDrawerOpen(false)} aria-hidden="true">
            <span />
          </div>
          <div className="earth-drawer-header">
            <div>
              <h2>
                <Globe size={18} strokeWidth={2} /> Trilhas Brasil 3D
              </h2>
              <small>
                {filteredTrails.length} de {combinedTrails.length} trilhas • 27 Estados + OSM Ao Vivo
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

          {/* Easy Search (Desktop) */}
          <div className="earth-search-box desktop-only-search">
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

          {/* 1-Click Category Filter */}
          <div className="earth-cat-chips desktop-only-chips">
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

          {/* State & Region Quick Jump */}
          <div className="earth-region-row">
            <label htmlFor="earth-state-select">UF:</label>
            <select
              id="earth-state-select"
              value={stateFilter}
              onChange={(e) => {
                const uf = e.target.value;
                setStateFilter(uf);
                if (uf) {
                  const first = combinedTrails.find((t) => (t.localizacao?.estado || 'GO') === uf);
                  if (first?.localizacao?.coordenadas?.coordinates) {
                    const [lng, lat] = first.localizacao.coordenadas.coordinates;
                    mapRef.current?.flyTo({ center: [lng, lat], zoom: 7.4, pitch: is3D ? 50 : 0, speed: 1.1 });
                    setStatusMsg(`Filtrando estado: ${uf}`);
                  }
                }
              }}
            >
              <option value="">Brasil (27 UFs)</option>
              {BRAZIL_STATES.map((st) => (
                <option key={st.uf} value={st.uf}>
                  {st.uf} — {st.nome}
                </option>
              ))}
            </select>
          </div>

          <div className="earth-region-row">
            <label htmlFor="earth-region-select">Destino:</label>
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
                      <MapPin size={12} /> {trail.localizacao?.municipio}, {trail.localizacao?.estado || 'GO'}
                    </span>
                    <div className="earth-item-meta">
                      <span>
                        <Star size={11} style={{ color: '#fbbf24', fill: '#fbbf24' }} />{' '}
                        {Number(trail.estatisticas?.media_avaliacoes || 4.8).toFixed(1)} ({trail.estatisticas?.total_avaliacoes || 42})
                      </span>
                      <span>• {trail.extensao_km}km</span>
                      <span>• {formatDifficulty(trail.dificuldade)}</span>
                      {dist && <span>• {dist} km</span>}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>
      )}

      {!cinemaMode && !drawerOpen && !selectedTrail && (
        <button
          type="button"
          className="earth-drawer-reopen"
          onClick={() => setDrawerOpen(true)}
        >
          <ChevronRight size={16} />
          <span>Trilhas ({filteredTrails.length})</span>
        </button>
      )}

      {/* Narrated 3D Aerial Tour Floating Card */}
      {tourActive && activeTourStop && !selectedTrail && (
        <div className="earth-tour-banner">
          <img src={activeTourStop.photo} alt={activeTourStop.name} className="tour-banner-thumb" />
          <div className="tour-banner-info">
            <span className="tour-banner-step mono">
              TOUR 3D • {tourStep + 1}/{TOUR_STOPS.length}
            </span>
            <strong>{activeTourStop.name}</strong>
            <small>{activeTourStop.city}</small>
            <p>{activeTourStop.note}</p>
            <div className="tour-banner-actions">
              <button
                type="button"
                className="k-btn neutral"
                onClick={() => jumpToTourStop(tourStep - 1)}
                aria-label="Parada anterior"
              >
                <ChevronLeft size={13} />
              </button>
              <button
                type="button"
                className="k-btn neutral"
                onClick={() => jumpToTourStop(tourStep + 1)}
                aria-label="Próxima parada"
              >
                <ChevronRight size={13} />
              </button>
              <Link to={`/trilhas/${activeTourStop.trailId}`} className="k-btn primary">
                <BookOpen size={13} /> Ver Guia
              </Link>
              <button type="button" className="k-btn neutral" onClick={() => setTourActive(false)}>
                <X size={13} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Right Google Earth Controls Dock */}
      {!cinemaMode && (
        <div className="earth-right-dock">
          <button
            type="button"
            className={`dock-btn ${tourActive ? 'active-orange' : ''}`}
            onClick={() => {
              setOrbiting(false);
              setSelectedTrail(null);
              setTourActive((prev) => !prev);
            }}
            title="Sobrevoar automaticamente as principais maravilhas de Goiás"
          >
            <Plane size={15} />
            <span>{tourActive ? `Parar (${tourStep + 1}/${TOUR_STOPS.length})` : 'Tour 3D'}</span>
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
            className="dock-btn"
            onClick={cycleSkyMode}
            title="Alternar atmosfera 3D (Dia / Pôr do Sol / Noite)"
          >
            {skyMode === 'day' && <Sun size={15} />}
            {skyMode === 'sunset' && <Sunset size={15} />}
            {skyMode === 'night' && <Moon size={15} />}
            <span>{SKY_PRESETS[skyMode].label}</span>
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
            title="Camadas de Satélite & Exagero do Relevo 3D"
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

          <button
            type="button"
            className="dock-btn"
            onClick={() => {
              setShowLayersMenu(false);
              setCinemaMode(true);
            }}
            title="Modo Cinema Tela Cheia 3D"
          >
            <Maximize2 size={15} />
            <span>Cinema</span>
          </button>

          <AmbientSoundToggle compact />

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
      )}

      {/* Layers & 3D Relief Exaggeration Popover */}
      {!cinemaMode && showLayersMenu && (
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

          <div className="layer-pop-divider" />
          <h4>
            <Sliders size={14} /> Relevo 3D (Exagero Altimétrico)
          </h4>
          <div className="layer-exag-row">
            {[
              { val: 1.0, label: '1x Real' },
              { val: 1.9, label: '2x Forte' },
              { val: 2.9, label: '3x Cânion' }
            ].map((opt) => (
              <button
                key={opt.val}
                type="button"
                className={`layer-exag-btn ${Math.abs(terrainExaggeration - opt.val) < 0.2 ? 'active' : ''}`}
                onClick={() => {
                  setIs3D(true);
                  setTerrainExaggeration(opt.val);
                  setStatusMsg(`Relevo 3D ajustado para ${opt.label}`);
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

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
      {!cinemaMode && selectedTrail && (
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
              {selectedTrail.localizacao?.municipio}, {selectedTrail.localizacao?.estado || 'GO'} • {selectedTrail.localizacao?.regiao}
            </small>
            <h3>{selectedTrail.nome}</h3>
            <Link to={`/trilhas/${selectedTrail._id}?tab=reviews`} className="knowledge-rating-link">
              <Star size={13} style={{ color: '#fbbf24', fill: '#fbbf24' }} />
              <strong>{Number(selectedTrail.estatisticas?.media_avaliacoes || 4.8).toFixed(1)}</strong>
              <span>({selectedTrail.estatisticas?.total_avaliacoes || 48} avaliações) • Ler relatos →</span>
            </Link>
            <p className="knowledge-desc">{selectedTrail.descricao.slice(0, 120)}...</p>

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

            {/* Copernicus DEM Elevation Sparkline */}
            <ElevationMiniSparkline profile={selectedElevation} />

            {/* Closest Stay Highlight */}
            {nearestStay && (
              <div className="knowledge-stay-strip">
                <BedDouble size={14} />
                <div>
                  <strong>Onde ficar: {nearestStay.nome}</strong>
                  <span>{nearestStay.distanciaAprox} • {nearestStay.faixaPreco}</span>
                </div>
                <Link to={`/trilhas/${selectedTrail._id}?tab=stays`} className="k-stay-link">
                  Ver
                </Link>
              </div>
            )}

            <div className="knowledge-actions">
              <Link to={`/trilhas/${selectedTrail._id}`} className="k-btn primary">
                <BookOpen size={13} /> Guia &amp; Hospedagem
              </Link>
              <button
                type="button"
                className="k-btn earth"
                onClick={() => handleFlyTrailRoute(selectedTrail)}
              >
                <Plane size={13} /> Voar Rota 3D
              </button>
              {selLat != null && selLng != null && (
                <>
                  <button
                    type="button"
                    className="k-btn neutral"
                    onClick={() => setShowMapsModal(true)}
                  >
                    <Satellite size={13} /> Satélite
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
                  {selLat.toFixed(5)}, {selLng.toFixed(5)} • {selectedTrail.localizacao?.municipio}, {selectedTrail.localizacao?.estado || 'GO'}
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
      {!cinemaMode && (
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
          {(() => {
            const activeUf = selectedTrail?.localizacao?.estado || stateFilter;
            const alertHit = activeUf
              ? inmetAlerts.find((a) => (a.ufs || []).includes(activeUf))
              : inmetAlerts[0];
            if (!alertHit) return null;
            return (
              <Link to="/forum?tab=noticias" className="earth-pill earth-inmet-pill">
                <AlertTriangle size={13} />
                <span>
                  INMET {activeUf || alertHit.ufs?.[0]}: {alertHit.titulo}
                </span>
              </Link>
            );
          })()}
        </div>
      )}
    </div>
  );
};

export default Explore;
