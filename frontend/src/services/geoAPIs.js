// Free Zero-Key Geolocation, Satellite Imagery, OSM Discovery & Real-Time Weather APIs for Trilhas Brasil
import { GOIAS_MUNICIPALITIES_246 } from '../data/goiasMunicipalities.js';

export const BRASIL_BOUNDS = {
  minLat: -33.90,
  maxLat: 5.40,
  minLng: -74.20,
  maxLng: -32.20
};

export const GOIAS_BOUNDS = {
  minLat: -19.50,
  maxLat: -12.39,
  minLng: -53.25,
  maxLng: -45.90
};

export const BRASIL_REGIONS = [
  { id: 'todos', label: 'Todo o Brasil (27 Estados)', center: [-14.8, -51.9], zoom: 4.3 },
  { id: 'corumba', label: 'Salto Corumbá & Corumbá de GO', center: [-15.8697, -48.7798], zoom: 12.6 },
  { id: 'veadeiros', label: 'Chapada dos Veadeiros (GO)', center: [-14.15, -47.65], zoom: 11 },
  { id: 'pireneus', label: 'Pirenópolis & Pireneus (GO)', center: [-15.82, -48.92], zoom: 11 },
  { id: 'diamantina', label: 'Chapada Diamantina (BA)', center: [-12.60, -41.45], zoom: 10.2 },
  { id: 'canastra', label: 'Serra da Canastra & Capitólio (MG)', center: [-20.45, -46.40], zoom: 10.2 },
  { id: 'rj_serra', label: 'Serra dos Órgãos, Rio & Ilha Grande (RJ)', center: [-22.72, -43.25], zoom: 9.2 },
  { id: 'mantiqueira', label: 'Serra da Mantiqueira & Caparaó (SP/MG/ES)', center: [-22.52, -45.10], zoom: 8.8 },
  { id: 'sul_canions', label: 'Cânions do Sul & Urubici (RS/SC)', center: [-28.85, -49.95], zoom: 9.4 },
  { id: 'iguacu', label: 'Cataratas do Iguaçu & Serra do Mar (PR)', center: [-25.55, -51.60], zoom: 7.4 },
  { id: 'jalapao', label: 'Jalapão & Chapada das Mesas (TO/MA)', center: [-9.20, -46.85], zoom: 7.4 },
  { id: 'lencois', label: 'Lençóis Maranhenses & Nordeste (MA/PE/CE)', center: [-4.50, -40.50], zoom: 6.4 },
  { id: 'pantanal', label: 'Bonito & Chapada dos Guimarães (MS/MT)', center: [-18.30, -56.10], zoom: 6.8 },
  { id: 'amazonia', label: 'Amazônia, Neblina & Monte Roraima (AM/RR/PA)', center: [-0.80, -60.50], zoom: 5.5 },
  { id: 'itiquira', label: 'Formosa & Salto do Itiquira (GO)', center: [-15.37, -47.46], zoom: 12 },
  { id: 'terraronca', label: 'Terra Ronca & Mambaí (GO)', center: [-13.73, -46.36], zoom: 11 },
  { id: 'caldas', label: 'Caldas Novas & PESCAN (GO)', center: [-17.78, -48.67], zoom: 12 },
  { id: 'emas', label: 'Parque Nacional das Emas (GO)', center: [-18.15, -52.88], zoom: 11 },
  { id: 'goiania', label: 'Goiânia & Serra Dourada (GO)', center: [-16.35, -49.65], zoom: 9.5 }
];

export const GOIAS_REGIONS = BRASIL_REGIONS;

export const MAP_LAYERS = {
  google_hybrid: {
    id: 'google_hybrid',
    label: 'Google Satélite Híbrido HD',
    shortLabel: 'Satélite HD',
    url: 'https://mt{s}.google.com/vt/lyrs=y&scale=2&x={x}&y={y}&z={z}',
    subdomains: ['0', '1', '2', '3'],
    attribution: '&copy; Google Maps Satellite',
    maxNativeZoom: 17,
    maxZoom: 19
  },
  google_sat: {
    id: 'google_sat',
    label: 'Google Earth Satélite HD',
    shortLabel: 'Google Earth',
    url: 'https://mt{s}.google.com/vt/lyrs=s&scale=2&x={x}&y={y}&z={z}',
    subdomains: ['0', '1', '2', '3'],
    attribution: '&copy; Google Satellite Imagery',
    maxNativeZoom: 17,
    maxZoom: 19
  },
  esri_sat: {
    id: 'esri_sat',
    label: 'Esri Maxar Satélite HD',
    shortLabel: 'Esri Satélite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    labelsUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri, Maxar, Earthstar Geographics',
    maxNativeZoom: 16,
    maxZoom: 19
  },
  topo: {
    id: 'topo',
    label: 'Topográfico (Curvas de Nível)',
    shortLabel: 'Topográfico',
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenTopoMap / OpenStreetMap',
    maxNativeZoom: 15,
    maxZoom: 18
  },
  osm: {
    id: 'osm',
    label: 'OpenStreetMap Trilhas',
    shortLabel: 'OSM Padrão',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    maxNativeZoom: 18,
    maxZoom: 19
  }
};

export const WAYMARKED_HIKING_OVERLAY = {
  url: 'https://tile.waymarkedtrails.org/hiking/{z}/{x}/{y}.png',
  attribution: '&copy; Waymarked Trails (OSM)'
};

export const TERRARIUM_DEM_TILES = [
  'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'
];

const OVERPASS_MIRRORS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.private.coffee/api/interpreter'
];

const LIVE_TRAILS_KEY = 'tg_live_trails';
const IBGE_MUNS_KEY = 'tg_ibge_goias_muns_v1';
const WEATHER_CACHE_PREFIX = 'tg_weather_';

export function haversineDistanceKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function getSatelliteSnapshotUrl(lat, lng, delta = 0.028, width = 960, height = 540) {
  const safeLat = Number(lat) || -14.1318;
  const safeLng = Number(lng) || -47.5186;
  const d = Math.max(Number(delta) || 0.028, 0.018);
  const lngRatio = 1.65;
  const minLng = (safeLng - d * lngRatio).toFixed(5);
  const minLat = (safeLat - d).toFixed(5);
  const maxLng = (safeLng + d * lngRatio).toFixed(5);
  const maxLat = (safeLat + d).toFixed(5);
  return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=${minLng},${minLat},${maxLng},${maxLat}&bboxSR=4326&imageSR=4326&size=${width},${height}&format=jpg&f=image`;
}

export function getGoogleMapsEmbedUrl(lat, lng, mode = 'k', zoom = 15) {
  return `https://www.google.com/maps?q=${Number(lat).toFixed(5)},${Number(lng).toFixed(5)}&t=${mode}&z=${zoom}&output=embed`;
}

export function getGoogleEarthUrl(lat, lng) {
  return `https://earth.google.com/web/@${Number(lat).toFixed(5)},${Number(lng).toFixed(5)},950a,1600d,35y,0h,52t,0r`;
}

export function getGoogleMapsDirUrl(lat, lng) {
  return `https://www.google.com/maps/dir/?api=1&destination=${Number(lat).toFixed(5)},${Number(lng).toFixed(5)}`;
}

export function getGoogleStreetViewUrl(lat, lng) {
  return `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${Number(lat).toFixed(5)},${Number(lng).toFixed(5)}`;
}

export function isInsideBrazil(lat, lng) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  return (
    lat >= BRASIL_BOUNDS.minLat &&
    lat <= BRASIL_BOUNDS.maxLat &&
    lng >= BRASIL_BOUNDS.minLng &&
    lng <= BRASIL_BOUNDS.maxLng
  );
}

export function isInsideGoias(lat, lng) {
  return isInsideBrazil(lat, lng);
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    return res;
  } finally {
    clearTimeout(timer);
  }
}

export function readLiveTrailsCache() {
  try {
    const raw = localStorage.getItem(LIVE_TRAILS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function persistLiveTrails(newTrails = []) {
  if (!Array.isArray(newTrails) || newTrails.length === 0) return readLiveTrailsCache();
  try {
    const existing = readLiveTrailsCache();
    const map = new Map();
    [...existing, ...newTrails].forEach((t) => {
      if (t && t._id) map.set(t._id, t);
    });
    const merged = Array.from(map.values()).slice(-150);
    localStorage.setItem(LIVE_TRAILS_KEY, JSON.stringify(merged));
    return merged;
  } catch {
    return newTrails;
  }
}

export async function fetchGoiasMunicipalities() {
  // Official 246 municipalities of Goias (IBGE) bundled locally — instant load & zero browser CORS errors
  return GOIAS_MUNICIPALITIES_246;
}

function classifyOsmItem(tags = {}) {
  if (tags.natural === 'waterfall' || tags.osm_value === 'waterfall') {
    return { catKey: 'cachoeira', categoria: 'Cachoeira', dificuldade: 'moderada', ext: 2.4, desnivel: 110, tempo: 1.8 };
  }
  if (tags.natural === 'cave_entrance' || /caverna|gruta|lapa/i.test(tags.name || '')) {
    return { catKey: 'caverna', categoria: 'Caverna / Gruta', dificuldade: 'moderada', ext: 4.0, desnivel: 120, tempo: 3.0 };
  }
  if (tags.route === 'mtb' || tags.route === 'bicycle') {
    return { catKey: 'trilha', categoria: 'Ciclismo / MTB', dificuldade: 'moderada', ext: 18.0, desnivel: 320, tempo: 2.5 };
  }
  if (tags.tourism === 'viewpoint' || tags.natural === 'peak' || tags.osm_value === 'peak' || tags.osm_value === 'viewpoint') {
    return { catKey: 'mirante', categoria: 'Mirante / Pico', dificuldade: 'moderada', ext: 4.5, desnivel: 220, tempo: 2.5 };
  }
  if (tags.leisure === 'nature_reserve' || tags.boundary === 'national_park' || tags.boundary === 'protected_area') {
    return { catKey: 'parque', categoria: 'Parque / Reserva', dificuldade: 'facil', ext: 5.0, desnivel: 120, tempo: 2.5 };
  }
  return { catKey: 'trilha', categoria: 'Trilha OSM', dificuldade: 'moderada', ext: 6.0, desnivel: 180, tempo: 3.0 };
}

function buildLiveTrailObject({ id, name, lat, lng, municipio, fonte, tags = {}, rota = [] }) {
  const cls = classifyOsmItem(tags);
  const satClose = getSatelliteSnapshotUrl(lat, lng, 0.007, 960, 540);
  const satWide = getSatelliteSnapshotUrl(lat, lng, 0.025, 960, 540);

  let computedKm = cls.ext;
  if (rota.length > 1) {
    let sum = 0;
    for (let i = 1; i < rota.length; i++) {
      sum += haversineDistanceKm(rota[i - 1][0], rota[i - 1][1], rota[i][0], rota[i][1]);
    }
    if (sum >= 0.3) computedKm = Number(sum.toFixed(1));
  }

  return {
    _id: id,
    nome: name,
    descricao: `${cls.categoria} mapeada em tempo real via OpenStreetMap em ${municipio}, Goiás (lat ${lat.toFixed(4)}, lng ${lng.toFixed(4)}). Inclui imagens aéreas de satélite, clima em tempo real e exportação GPX.`,
    localizacao: {
      municipio: municipio || 'Goiás',
      estado: 'GO',
      regiao: `${cls.categoria} • Tempo Real`,
      coordenadas: { type: 'Point', coordinates: [lng, lat] }
    },
    rota: rota.length > 1 ? rota : [[lat, lng]],
    waypoints: [
      {
        nome: name,
        tipo: tags.natural === 'waterfall' ? 'cachoeira' : tags.tourism === 'viewpoint' ? 'mirante' : 'inicio',
        lat,
        lng,
        descricao: `Coordenadas ao vivo (${lat.toFixed(5)}, ${lng.toFixed(5)})`
      }
    ],
    tipo: tags.route === 'mtb' || tags.route === 'bicycle' ? 'ciclismo' : 'pedestre',
    dificuldade: cls.dificuldade,
    extensao_km: computedKm,
    desnivel_metros: cls.desnivel,
    tempo_estimado_horas: cls.tempo,
    bioma: 'Cerrado',
    clima: {
      melhor_epoca: 'Abril a Setembro (seca) / Outubro a Março (cachoeiras cheias)',
      temperatura_media: '21-29°C',
      precipitacao: 'Sazonal'
    },
    pontos_apoio: [],
    seguranca: {
      nivel_sinal: 'fraco',
      areas_sem_cobertura: ['Vales e áreas rurais do Cerrado'],
      fauna_local: ['Fauna nativa da biodiversidade brasileira'],
      riscos: ['Pedras escorregadias', 'Exposição solar', 'Mudança rápida de nível em córregos'],
      precaucoes: ['Leve água e protetor solar', 'Baixe o GPX antes de iniciar', 'Confirme acesso local / portaria']
    },
    infraestrutura: {
      sinalizacao: 'moderada',
      manutencao: 'natural',
      acessibilidade: 'Trilha em área natural mapeada no OSM'
    },
    foto_satelite: satClose,
    foto_verificada: false,
    foto_fonte: 'Satélite Real HD (OSM GPS)',
    fotos: [satClose, satWide],
    caminho_veadeiros: /alto paraíso|cavalcante|colinas|são joão/i.test(municipio || ''),
    disponivel_offline: false,
    fonte: fonte || 'osm_live',
    categoria: cls.catKey,
    categoria_osm: cls.categoria,
    estatisticas: {
      media_avaliacoes: 4.7,
      total_avaliacoes: 0,
      popularidade: 76,
      total_conclusoes: 0
    }
  };
}

function photonFeatureToTrail(feature, fallbackMun = '') {
  const props = feature?.properties || {};
  const coords = feature?.geometry?.coordinates;
  if (!coords || coords.length < 2) return null;
  const lng = Number(coords[0]);
  const lat = Number(coords[1]);
  if (!isInsideGoias(lat, lng, props.state)) return null;

  const osmKey = props.osm_key || '';
  const osmValue = props.osm_value || '';
  if (['shop', 'amenity', 'office', 'craft', 'healthcare'].includes(osmKey)) return null;
  if (!['highway', 'natural', 'tourism', 'leisure', 'boundary', 'route', 'waterway', 'place'].includes(osmKey)) {
    return null;
  }
  if (osmKey === 'place' && !/park|locality|nature/i.test(`${props.name} ${osmValue}`)) {
    if (!/(trilha|cachoeira|serra|parque|mirante|cânion|canion|gruta|caverna|salto|poço|poco|morro)/i.test(props.name || '')) {
      return null;
    }
  }

  const name = props.name || `${osmValue} em ${props.city || fallbackMun || 'Goiás'}`;
  const municipio = props.city || props.town || props.county || fallbackMun || 'Goiás';
  const id = `live-osm-${props.osm_type || 'N'}-${props.osm_id || `${lat.toFixed(4)}_${lng.toFixed(4)}`}`;

  return buildLiveTrailObject({
    id,
    name,
    lat,
    lng,
    municipio,
    fonte: 'photon_osm',
    tags: {
      [osmKey]: osmValue,
      osm_value: osmValue,
      natural: osmValue === 'waterfall' ? 'waterfall' : undefined,
      tourism: osmValue === 'viewpoint' ? 'viewpoint' : undefined
    }
  });
}

function dedupeTrails(list) {
  const seen = new Map();
  for (const t of list) {
    if (!t || !t.nome) continue;
    const key = t.nome.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    if (!seen.has(key)) {
      seen.set(key, t);
    } else if ((t.rota?.length || 0) > (seen.get(key).rota?.length || 0)) {
      seen.set(key, t);
    }
  }
  return Array.from(seen.values());
}

export async function searchLiveGoiasPlaces(query = '', municipio = '') {
  const cleanQuery = (query || '').trim();
  const cleanMun = (municipio || '').trim();
  const searches = [];

  if (cleanQuery) {
    searches.push(`${cleanQuery}${cleanMun ? ` ${cleanMun}` : ''} Brasil`);
  }
  if (cleanMun && !cleanQuery) {
    searches.push(`cachoeira ${cleanMun} Brasil`);
    searches.push(`trilha ${cleanMun} Brasil`);
    searches.push(`parque serra mirante ${cleanMun} Brasil`);
  }
  if (!cleanQuery && !cleanMun) {
    searches.push('cachoeira parque nacional Brasil');
    searches.push('trilha serra Brasil');
  }

  const bbox = `${BRASIL_BOUNDS.minLng},${BRASIL_BOUNDS.minLat},${BRASIL_BOUNDS.maxLng},${BRASIL_BOUNDS.maxLat}`;
  const settled = await Promise.allSettled(
    searches.slice(0, 3).map(async (q) => {
      const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&bbox=${bbox}&limit=18&lang=default`;
      const res = await fetchWithTimeout(url, {}, 7500);
      if (!res.ok) return [];
      const json = await res.json();
      return (json.features || []).map((f) => photonFeatureToTrail(f, cleanMun)).filter(Boolean);
    })
  );

  const collected = [];
  for (const item of settled) {
    if (item.status === 'fulfilled') collected.push(...item.value);
  }

  const unique = dedupeTrails(collected);
  persistLiveTrails(unique);
  return unique;
}

async function queryOverpassBounds(south, west, north, east) {
  const s = Number(south).toFixed(4);
  const w = Number(west).toFixed(4);
  const n = Number(north).toFixed(4);
  const e = Number(east).toFixed(4);
  const q = `[out:json][timeout:8];(relation["route"~"hiking|foot|mtb"](${s},${w},${n},${e});way["highway"~"path|track|footway"]["name"](${s},${w},${n},${e});node["natural"="waterfall"](${s},${w},${n},${e});node["tourism"="viewpoint"]["name"](${s},${w},${n},${e}););out center 35;`;

  for (const endpoint of OVERPASS_MIRRORS) {
    try {
      const body = new URLSearchParams({ data: q });
      const res = await fetchWithTimeout(
        endpoint,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
          body: body.toString()
        },
        8000
      );
      if (!res.ok) continue;
      const json = await res.json();
      const elements = json.elements || [];
      return elements
        .map((el) => {
          const lat = el.lat ?? el.center?.lat ?? el.bounds?.minlat;
          const lng = el.lon ?? el.center?.lon ?? el.bounds?.minlon;
          const name = el.tags?.name;
          if (!name || !isInsideGoias(lat, lng)) return null;
          const rota = Array.isArray(el.geometry) ? el.geometry.map((pt) => [pt.lat, pt.lon]) : [];
          return buildLiveTrailObject({
            id: `live-ov-${el.type}-${el.id}`,
            name,
            lat,
            lng,
            municipio: el.tags['addr:city'] || el.tags.municipality || 'Goiás',
            fonte: 'overpass_osm',
            tags: el.tags,
            rota
          });
        })
        .filter(Boolean);
    } catch {
      // try next mirror
    }
  }
  return [];
}

export async function discoverLiveTrailsInBounds(bounds) {
  const s = Math.max(bounds.south, BRASIL_BOUNDS.minLat);
  const w = Math.max(bounds.west, BRASIL_BOUNDS.minLng);
  const n = Math.min(bounds.north, BRASIL_BOUNDS.maxLat);
  const e = Math.min(bounds.east, BRASIL_BOUNDS.maxLng);

  const centerLat = ((s + n) / 2).toFixed(4);
  const centerLng = ((w + e) / 2).toFixed(4);
  const bboxParam = `${w.toFixed(4)},${s.toFixed(4)},${e.toFixed(4)},${n.toFixed(4)}`;

  const terms = ['cachoeira', 'trilha', 'parque', 'mirante', 'serra'];
  const [overpassRes, ...photonRes] = await Promise.allSettled([
    queryOverpassBounds(s, w, n, e),
    ...terms.map(async (term) => {
      const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(term)}&lat=${centerLat}&lon=${centerLng}&bbox=${bboxParam}&limit=15&lang=default`;
      const res = await fetchWithTimeout(url, {}, 7000);
      if (!res.ok) return [];
      const json = await res.json();
      return (json.features || []).map((f) => photonFeatureToTrail(f)).filter(Boolean);
    })
  ]);

  const sourcesUsed = [];
  const trails = [];

  if (overpassRes.status === 'fulfilled' && overpassRes.value.length > 0) {
    trails.push(...overpassRes.value);
    sourcesUsed.push('Overpass OSM');
  }
  let photonHits = 0;
  for (const r of photonRes) {
    if (r.status === 'fulfilled' && r.value.length > 0) {
      trails.push(...r.value);
      photonHits += r.value.length;
    }
  }
  if (photonHits > 0) sourcesUsed.push('Photon OSM');

  const deduped = dedupeTrails(trails);
  persistLiveTrails(deduped);
  return { trails: deduped, sourcesUsed };
}

export async function fetchNearbyWikimediaPhotos(lat, lng, queryName = '') {
  const cleanTitle = (t) => (t || '').replace(/^File:/i, '').replace(/\.[^.]+$/, '').replace(/_/g, ' ');
  const isUsefulPhoto = (title, mime) => {
    if (!mime || !/^image\/(jpeg|png|webp)$/i.test(mime)) return false;
    const low = (title || '').toLowerCase();
    if (/(bandeira|brasao|brasão|map|mapa|locator|diagram|logo|flag|coat_of_arms|iss0)/i.test(low)) {
      return false;
    }
    return true;
  };

  const results = [];
  const seenUrls = new Set();

  const parseWikiPages = (pagesObj) => {
    if (!pagesObj) return;
    for (const p of Object.values(pagesObj)) {
      const ii = p?.imageinfo?.[0];
      if (!ii) continue;
      const imgUrl = ii.thumburl || ii.url;
      if (!imgUrl || seenUrls.has(imgUrl)) continue;
      if (!isUsefulPhoto(p.title, ii.mime)) continue;
      seenUrls.add(imgUrl);
      const artistRaw = ii.extmetadata?.Artist?.value || '';
      const artist = artistRaw.replace(/<[^>]+>/g, '').trim().slice(0, 60);
      results.push({
        url: imgUrl,
        title: cleanTitle(p.title),
        attribution: artist ? `Foto real Wikimedia Commons • ${artist}` : 'Foto real geotagueada • Wikimedia Commons',
        source: 'Wikimedia Commons'
      });
    }
  };

  try {
    const geoUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=geosearch&ggsnamespace=6&ggscoord=${lat}|${lng}&ggsradius=10000&ggslimit=10&prop=imageinfo&iiprop=url|mime|extmetadata&iiurlwidth=960&format=json&origin=*`;
    const geoRes = await fetchWithTimeout(geoUrl, {}, 8000);
    if (geoRes.ok) {
      const geoJson = await geoRes.json();
      parseWikiPages(geoJson.query?.pages);
    }
  } catch {
    // ignore geosearch errors
  }

  if (queryName && results.length < 4) {
    try {
      const searchUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(queryName + ' Goias')}&gsrlimit=6&prop=imageinfo&iiprop=url|mime|extmetadata&iiurlwidth=960&format=json&origin=*`;
      const sRes = await fetchWithTimeout(searchUrl, {}, 8000);
      if (sRes.ok) {
        const sJson = await sRes.json();
        parseWikiPages(sJson.query?.pages);
      }
    } catch {
      // ignore search errors
    }
  }

  return results.slice(0, 8);
}

function mapMetSymbolToPt(symbol = '') {
  const s = symbol.toLowerCase();
  if (s.includes('thunder')) return { label: 'Tempestade com raios', icon: '⛈️' };
  if (s.includes('heavyrain')) return { label: 'Chuva forte (risco em cânions)', icon: '🌧️' };
  if (s.includes('rain') || s.includes('sleet')) return { label: 'Chuva na região', icon: '🌦️' };
  if (s.includes('cloudy') && !s.includes('partly')) return { label: 'Nublado', icon: '☁️' };
  if (s.includes('partlycloudy') || s.includes('fair')) return { label: 'Sol entre nuvens', icon: '⛅' };
  if (s.includes('fog')) return { label: 'Neblina matinal', icon: '🌫️' };
  return { label: 'Céu limpo', icon: '☀️' };
}

function mapWmoCodeToPt(code) {
  if (code === 0) return { label: 'Céu limpo', icon: '☀️' };
  if (code <= 3) return { label: 'Parcialmente nublado', icon: '⛅' };
  if (code <= 48) return { label: 'Neblina no vale', icon: '🌫️' };
  if (code <= 67 || code === 80 || code === 81) return { label: 'Chuva na trilha', icon: '🌦️' };
  if (code >= 95) return { label: 'Trovoada no Cerrado', icon: '⛈️' };
  return { label: 'Tempo firme', icon: '🌤️' };
}

function buildCerradoWeatherAlert({ tempC, humidity, precipMm }) {
  if (precipMm >= 1.2) {
    return 'Atenção: precipitação detectada. Risco de cabeça d’água em cânions e cachoeiras.';
  }
  if (humidity <= 30) {
    return 'Ar muito seco no Cerrado: reforce a hidratação (mín. 3L de água por pessoa).';
  }
  if (tempC >= 33) {
    return 'Calor intenso: inicie a caminhada cedo (antes das 8h) e use proteção UV.';
  }
  return 'Condições favoráveis para trilha. Mantenha hidratação e baixe o GPX.';
}

export async function fetchRealtimeWeather(lat, lng) {
  const safeLat = Number(lat).toFixed(3);
  const safeLng = Number(lng).toFixed(3);
  const cacheKey = `${WEATHER_CACHE_PREFIX}${safeLat}_${safeLng}`;

  try {
    const raw = sessionStorage.getItem(cacheKey);
    if (raw) {
      const cached = JSON.parse(raw);
      if (Date.now() - cached.ts < 15 * 60 * 1000) return cached.data;
    }
  } catch {
    // ignore cache error
  }

  let result = null;

  // Tier 1: MET Norway (Free, CORS *, no API key)
  try {
    const res = await fetchWithTimeout(
      `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${safeLat}&lon=${safeLng}`,
      {},
      7000
    );
    if (res.ok) {
      const json = await res.json();
      const first = json?.properties?.timeseries?.[0];
      const d = first?.data?.instant?.details;
      const next1h = first?.data?.next_1_hours || first?.data?.next_6_hours;
      if (d) {
        const tempC = Math.round(d.air_temperature);
        const humidity = Math.round(d.relative_humidity);
        const windKmh = Math.round((d.wind_speed || 0) * 3.6);
        const precipMm = Number((next1h?.details?.precipitation_amount || 0).toFixed(1));
        const mapped = mapMetSymbolToPt(next1h?.summary?.symbol_code);
        result = {
          tempC,
          humidity,
          windKmh,
          precipMm,
          conditionPt: mapped.label,
          icon: mapped.icon,
          provider: 'MET Norway (Tempo Real)',
          alert: buildCerradoWeatherAlert({ tempC, humidity, precipMm }),
          updatedAt: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
        };
      }
    }
  } catch {
    // fallback to Open-Meteo
  }

  // Tier 2: Open-Meteo
  if (!result) {
    try {
      const res = await fetchWithTimeout(
        `https://api.open-meteo.com/v1/forecast?latitude=${safeLat}&longitude=${safeLng}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&timezone=America%2FSao_Paulo`,
        {},
        6000
      );
      if (res.ok) {
        const json = await res.json();
        const cur = json?.current;
        if (cur) {
          const tempC = Math.round(cur.temperature_2m);
          const humidity = Math.round(cur.relative_humidity_2m);
          const windKmh = Math.round(cur.wind_speed_10m || 0);
          const precipMm = Number((cur.precipitation || 0).toFixed(1));
          const mapped = mapWmoCodeToPt(cur.weather_code);
          result = {
            tempC,
            humidity,
            windKmh,
            precipMm,
            conditionPt: mapped.label,
            icon: mapped.icon,
            provider: 'Open-Meteo (Tempo Real)',
            alert: buildCerradoWeatherAlert({ tempC, humidity, precipMm }),
            updatedAt: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
          };
        }
      }
    } catch {
      // fallback to wttr.in
    }
  }

  // Tier 3: wttr.in
  if (!result) {
    try {
      const res = await fetchWithTimeout(`https://wttr.in/${safeLat},${safeLng}?format=j1`, {}, 7000);
      if (res.ok) {
        const json = await res.json();
        const cc = json?.current_condition?.[0];
        if (cc) {
          const tempC = Number(cc.temp_C);
          const humidity = Number(cc.humidity);
          const windKmh = Number(cc.windspeedKmph);
          const precipMm = Number(cc.precipMM || 0);
          result = {
            tempC,
            humidity,
            windKmh,
            precipMm,
            conditionPt: precipMm > 0.5 ? 'Chuva leve' : 'Tempo aberto',
            icon: precipMm > 0.5 ? '🌦️' : '☀️',
            provider: 'wttr.in (Tempo Real)',
            alert: buildCerradoWeatherAlert({ tempC, humidity, precipMm }),
            updatedAt: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
          };
        }
      }
    } catch {
      // final fallback null
    }
  }

  if (result) {
    try {
      sessionStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data: result }));
    } catch {
      // ignore storage error
    }
  }
  return result;
}

export async function fetchRealtimeElevationProfile(routePoints = [], fallbackGain = 220, totalKm = 8) {
  const pts = Array.isArray(routePoints) && routePoints.length > 0 ? routePoints : [[-14.1318, -47.5186]];
  const sampleCount = 16;
  const sampled = [];

  for (let i = 0; i < sampleCount; i++) {
    const idx = pts.length === 1 ? 0 : Math.min(pts.length - 1, Math.round((i / (sampleCount - 1)) * (pts.length - 1)));
    sampled.push(pts[idx]);
  }

  let elevations = null;
  let source = 'Estimativa Altimétrica';

  try {
    if (pts.length === 1) {
      // Query real Copernicus DEM altitude at the verified destination point, then model expected gain honestly
      const res = await fetchWithTimeout(
        `https://api.open-meteo.com/v1/elevation?latitude=${Number(pts[0][0]).toFixed(5)}&longitude=${Number(pts[0][1]).toFixed(5)}`,
        {},
        6000
      );
      if (res.ok) {
        const json = await res.json();
        const baseElev = Array.isArray(json.elevation) && Number.isFinite(json.elevation[0]) ? Math.round(json.elevation[0]) : null;
        if (baseElev !== null) {
          const targetGain = Math.max(20, Number(fallbackGain || 160));
          elevations = sampled.map((_, i) => {
            const progress = i / (sampleCount - 1);
            return Math.max(0, Math.round(baseElev - targetGain * 0.45 + Math.sin(progress * Math.PI) * targetGain));
          });
          source = `Altitude real (${baseElev}m • Copernicus DEM) + desnível de referência`;
        }
      }
    } else {
      const lats = sampled.map((p) => Number(p[0]).toFixed(5)).join(',');
      const lngs = sampled.map((p) => Number(p[1]).toFixed(5)).join(',');
      const res = await fetchWithTimeout(
        `https://api.open-meteo.com/v1/elevation?latitude=${lats}&longitude=${lngs}`,
        {},
        6000
      );
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json.elevation) && json.elevation.length === sampled.length) {
          elevations = json.elevation.map((e) => Math.round(e));
          source = 'Copernicus DEM 90m (Open-Meteo AO VIVO)';
        }
      }
    }
  } catch {
    // use smooth fallback below
  }

  if (!elevations) {
    const base = 980;
    const gain = Number(fallbackGain || 220);
    elevations = sampled.map((_, i) => {
      const progress = i / (sampleCount - 1);
      return Math.round(base + Math.sin(progress * Math.PI) * gain + Math.cos(i * 1.4) * 14);
    });
  }

  let gain = 0;
  let loss = 0;
  const profile = elevations.map((elev, i) => {
    const progress = i / (sampleCount - 1);
    const dist = Number((totalKm * progress).toFixed(2));
    let grade = 0;
    if (i > 0) {
      const diff = elev - elevations[i - 1];
      if (diff > 0) gain += diff;
      else loss += Math.abs(diff);
      const stepMeters = Math.max(80, (totalKm * 1000) / (sampleCount - 1));
      grade = Number(((diff / stepMeters) * 100).toFixed(1));
    }
    return { distance: dist, elevation: elev, grade };
  });

  return {
    points: profile,
    minElevation: Math.min(...elevations),
    maxElevation: Math.max(...elevations),
    gain: Math.max(gain, Number(fallbackGain || 0) > 0 && gain === 0 ? Number(fallbackGain) : gain),
    loss,
    source
  };
}

export async function fetchFootRouteOSRM(startLatLng, endLatLng) {
  if (!startLatLng || !endLatLng) return null;
  try {
    const url = `https://routing.openstreetmap.de/routed-foot/route/v1/foot/${startLatLng[1]},${startLatLng[0]};${endLatLng[1]},${endLatLng[0]}?overview=full&geometries=geojson`;
    const res = await fetchWithTimeout(url, {}, 8000);
    if (!res.ok) return null;
    const json = await res.json();
    const route = json?.routes?.[0];
    if (!route?.geometry?.coordinates) return null;
    const coordinates = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
    return {
      coordinates,
      distanceKm: Number((route.distance / 1000).toFixed(2)),
      durationMin: Math.round(route.duration / 60)
    };
  } catch {
    return null;
  }
}

export async function detectUserLocationLive() {
  if (typeof navigator !== 'undefined' && navigator.geolocation) {
    try {
      const pos = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 5500,
          maximumAge: 60000
        });
      });
      return {
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        city: 'Sua localização GPS',
        source: 'gps'
      };
    } catch {
      // Fallback to IP geolocation
    }
  }

  try {
    const res = await fetchWithTimeout('https://get.geojs.io/v1/ip/geo.json', {}, 5000);
    if (res.ok) {
      const json = await res.json();
      const lat = Number(json.latitude);
      const lng = Number(json.longitude);
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        return {
          lat,
          lng,
          city: json.city ? `${json.city}, ${json.region || 'BR'}` : 'Localização por IP',
          source: 'ip'
        };
      }
    }
  } catch {
    // final default to Goiânia, GO
  }

  return {
    lat: -16.6869,
    lng: -49.2648,
    city: 'Goiânia, GO (padrão)',
    source: 'default'
  };
}

/**
 * Live zero-key OpenStreetMap Overpass lookup for real nearby accommodations
 * (pousadas, hotéis, chalés, campings, hostels) around a waterfall or trail coordinate.
 */
export async function fetchNearbyStaysOSM(lat, lng, radiusMeters = 18000) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return [];
  const cacheKey = `tg_osm_stays_${lat.toFixed(2)}_${lng.toFixed(2)}`;
  try {
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Date.now() - parsed.ts < 30 * 60 * 1000) return parsed.data;
    }
  } catch {
    // ignore storage errors
  }

  const query = `[out:json][timeout:10];(node["tourism"~"hotel|guest_house|camp_site|chalet|hostel|motel"](around:${radiusMeters},${lat.toFixed(5)},${lng.toFixed(5)});way["tourism"~"hotel|guest_house|camp_site|chalet|hostel"](around:${radiusMeters},${lat.toFixed(5)},${lng.toFixed(5)}););out center 18;`;

  const typeMap = {
    hotel: 'Hotel',
    guest_house: 'Pousada',
    camp_site: 'Camping',
    chalet: 'Chalé',
    hostel: 'Hostel',
    motel: 'Hospedagem'
  };

  for (const endpoint of OVERPASS_MIRRORS.slice(0, 2)) {
    try {
      const res = await fetchWithTimeout(
        endpoint,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: `data=${encodeURIComponent(query)}`
        },
        7500
      );
      if (!res.ok) continue;
      const json = await res.json();
      const elements = Array.isArray(json.elements) ? json.elements : [];
      const seen = new Set();
      const stays = elements
        .map((el) => {
          const tags = el.tags || {};
          const name = (tags.name || '').trim();
          if (!name) return null;
          const norm = name.toLowerCase();
          if (seen.has(norm)) return null;
          seen.add(norm);
          const elLat = el.lat ?? el.center?.lat;
          const elLng = el.lon ?? el.center?.lon;
          if (!Number.isFinite(elLat) || !Number.isFinite(elLng)) return null;
          const distKm = Number(haversineDistanceKm(lat, lng, elLat, elLng).toFixed(1));
          return {
            id: `osm-stay-${el.id}`,
            nome: name,
            tipoLabel: typeMap[tags.tourism] || 'Hospedagem',
            distKm,
            lat: elLat,
            lng: elLng,
            phone: tags.phone || tags['contact:phone'] || tags['contact:whatsapp'] || '',
            website: tags.website || tags['contact:website'] || '',
            city: tags['addr:city'] || ''
          };
        })
        .filter(Boolean)
        .sort((a, b) => a.distKm - b.distKm)
        .slice(0, 8);

      try {
        sessionStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data: stays }));
      } catch {
        // ignore storage errors
      }
      return stays;
    } catch {
      // try next Overpass mirror
    }
  }

  return [];
}

/**
 * Fetch REAL surveyed hiking / footpath trail geometries around a verified GPS coordinate via OpenStreetMap Overpass.
 * Never fabricates straight lines — returns ONLY real OSM ways mapped on the ground.
 */
export async function fetchRealTrailGeometryOSM(lat, lng, radiusM = 1600) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return [];
  const cacheKey = `tb_osm_paths_${lat.toFixed(3)}_${lng.toFixed(3)}`;
  try {
    const cached = JSON.parse(localStorage.getItem(cacheKey) || 'null');
    if (cached && Date.now() - cached.ts < 24 * 3600 * 1000) {
      return cached.paths || [];
    }
  } catch {
    // ignore corrupted cache
  }

  const query = `[out:json][timeout:6];(way["highway"~"^(path|footway|steps|bridleway)$"](around:${radiusM},${lat},${lng});way["highway"="track"]["foot"!="no"](around:${Math.round(radiusM * 0.75)},${lat},${lng}););out geom 45;`;

  const controllers = OVERPASS_MIRRORS.map(() => new AbortController());
  const timer = setTimeout(() => controllers.forEach((c) => c.abort()), 5200);

  try {
    const paths = await Promise.any(
      OVERPASS_MIRRORS.map(async (endpoint, idx) => {
        const res = await fetch(endpoint, {
          method: 'POST',
          signal: controllers[idx].signal,
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: 'data=' + encodeURIComponent(query)
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        return (data.elements || [])
          .filter((el) => el.type === 'way' && Array.isArray(el.geometry) && el.geometry.length >= 2)
          .map((el) => ({
            id: `osm-way-${el.id}`,
            name: el.tags?.name || (el.tags?.highway === 'track' ? 'Estrada / Acesso Rural (OSM)' : 'Trilha Mapeada (OSM)'),
            highway: el.tags?.highway || 'path',
            points: el.geometry.map((g) => [g.lat, g.lon])
          }))
          .slice(0, 30);
      })
    );
    clearTimeout(timer);
    controllers.forEach((c) => c.abort());
    try {
      localStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), paths }));
    } catch {
      // ignore storage quota
    }
    return paths;
  } catch {
    clearTimeout(timer);
    return [];
  }
}
