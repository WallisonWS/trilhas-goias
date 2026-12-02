// Real-Time Zero-Key Brazilian Ecotourism News, Official INMET Alerts & Live Park Conditions
// Verified browser CORS endpoints: AltaMontanha WP REST, ((o))eco WP REST, Agência Brasil RSS, INMET Oficial & Open-Meteo

const NEWS_CACHE_KEY = 'tb_live_news_v1';
const INMET_CACHE_KEY = 'tb_live_inmet_v1';
const PARKS_CACHE_KEY = 'tb_live_parks_v1';
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes fresh window

export const LIVE_PARK_HUBS = [
  { id: 'corumba', nome: 'Salto Corumbá', cidade: 'Corumbá de Goiás', uf: 'GO', lat: -15.8697, lng: -48.7798, exploreRegion: 'corumba', trailId: 'salto-corumba' },
  { id: 'veadeiros', nome: 'Chapada dos Veadeiros', cidade: 'Alto Paraíso', uf: 'GO', lat: -14.1318, lng: -47.5186, exploreRegion: 'veadeiros', trailId: 'trilha-dos-saltos' },
  { id: 'diamantina', nome: 'Chapada Diamantina', cidade: 'Lençóis / Palmeiras', uf: 'BA', lat: -12.4586, lng: -41.4728, exploreRegion: 'diamantina', trailId: 'morro-pai-inacio-ba' },
  { id: 'canastra', nome: 'Serra da Canastra', cidade: 'São Roque de Minas', uf: 'MG', lat: -20.3086, lng: -46.5236, exploreRegion: 'canastra', trailId: 'cachoeira-casca-danta-mg' },
  { id: 'ibitipoca', nome: 'Ibitipoca (Janela do Céu)', cidade: 'Lima Duarte', uf: 'MG', lat: -21.7069, lng: -43.8969, exploreRegion: 'canastra', trailId: 'janela-do-ceu-ibitipoca-mg' },
  { id: 'rj_serra', nome: 'Serra dos Órgãos & Rio', cidade: 'Teresópolis / Rio', uf: 'RJ', lat: -22.4547, lng: -42.9875, exploreRegion: 'rj_serra', trailId: 'pedra-da-gavea-rj' },
  { id: 'mantiqueira', nome: 'Mantiqueira & Pedra do Baú', cidade: 'São Bento do Sapucaí', uf: 'SP', lat: -22.6889, lng: -45.6589, exploreRegion: 'mantiqueira', trailId: 'pedra-do-bau-sao-bento-sp' },
  { id: 'canions_rs', nome: 'Cânion Itaimbezinho', cidade: 'Cambará do Sul', uf: 'RS', lat: -29.1672, lng: -50.0836, exploreRegion: 'sul_canions', trailId: 'canion-itaimbezinho-cambara-rs' },
  { id: 'urubici_sc', nome: 'Urubici & Serra Rio do Rastro', cidade: 'Urubici', uf: 'SC', lat: -28.1275, lng: -49.4767, exploreRegion: 'sul_canions', trailId: 'morro-da-igreja-pedra-furada-sc' },
  { id: 'iguacu', nome: 'Cataratas do Iguaçu', cidade: 'Foz do Iguaçu', uf: 'PR', lat: -25.6953, lng: -54.4367, exploreRegion: 'iguacu', trailId: 'cataratas-do-iguacu-trilha-pr' },
  { id: 'jalapao', nome: 'Jalapão (Fervedouros)', cidade: 'Mateiros', uf: 'TO', lat: -10.5625, lng: -46.6319, exploreRegion: 'jalapao', trailId: 'jalapao-fervedouros-dunas-to' },
  { id: 'bonito', nome: 'Bonito & Serra da Bodoquena', cidade: 'Bonito', uf: 'MS', lat: -21.1453, lng: -56.5914, exploreRegion: 'pantanal', trailId: 'gruta-lago-azul-bonito-ms' }
];

const STATE_NAME_TO_UF = {
  acre: 'AC',
  alagoas: 'AL',
  'amapá': 'AP',
  amapa: 'AP',
  amazonas: 'AM',
  bahia: 'BA',
  'ceará': 'CE',
  ceara: 'CE',
  'distrito federal': 'DF',
  'espírito santo': 'ES',
  'espirito santo': 'ES',
  'goiás': 'GO',
  goias: 'GO',
  'maranhão': 'MA',
  maranhao: 'MA',
  'mato grosso': 'MT',
  'mato grosso do sul': 'MS',
  'minas gerais': 'MG',
  'pará': 'PA',
  para: 'PA',
  'paraíba': 'PB',
  paraiba: 'PB',
  'paraná': 'PR',
  parana: 'PR',
  pernambuco: 'PE',
  'piauí': 'PI',
  piaui: 'PI',
  'rio de janeiro': 'RJ',
  'rio grande do norte': 'RN',
  'rio grande do sul': 'RS',
  'rondônia': 'RO',
  rondonia: 'RO',
  roraima: 'RR',
  'santa catarina': 'SC',
  'são paulo': 'SP',
  'sao paulo': 'SP',
  sergipe: 'SE',
  tocantins: 'TO'
};

function decodeHtmlEntities(str = '') {
  return String(str)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#039;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/&ldquo;/g, '“')
    .replace(/&rdquo;/g, '”')
    .replace(/&hellip;/g, '…')
    .replace(/\[\s*…\s*\]|\[\s*\.\.\.\s*\]/g, '…')
    .replace(/\s+/g, ' ')
    .trim();
}

function readCache(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Date.now() - (parsed.ts || 0) < CACHE_TTL_MS) {
      return parsed.data;
    }
  } catch {
    // ignore corrupted cache
  }
  return null;
}

function writeCache(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify({ ts: Date.now(), data }));
  } catch {
    // ignore storage quota errors
  }
}

async function fetchJsonWithTimeout(url, timeoutMs = 8500) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function detectNewsTopics(text = '') {
  const low = text.toLowerCase();
  const tags = [];
  if (/montanh|pico|cume|escalad|trilha|trekking|travessia|serra/.test(low)) tags.push('Trilhas & Montanha');
  if (/cachoeira|salto|cânion|canion|rio|poço|poco|gruta|caverna/.test(low)) tags.push('Cachoeiras & Água');
  if (/icmbio|parque nacional|parque estadual|unidade de conservação|reserva|apa\b/.test(low)) tags.push('Parques & ICMBio');
  if (/chuva|alerta|temporal|deslizamento|incêndio|incendio|fogo|seca|calor|vento|clima/.test(low)) tags.push('Clima & Segurança');
  if (/cerrado|veadeiros|goiás|goias|corumbá|pirenópolis|jalapão|canastra/.test(low)) tags.push('Cerrado');
  if (/amazônia|amazonia|pantanal|mata atlântica|caatinga|pampa/.test(low)) tags.push('Biomas do Brasil');
  return tags.length > 0 ? tags.slice(0, 3) : ['Natureza & Brasil'];
}

function normalizeDateMs(dateStr, assumeUtc = false) {
  if (!dateStr) return Date.now();
  const raw = String(dateStr).trim();
  const hasTz = /[zZ]|[+-]\d{2}:?\d{2}$/.test(raw);
  const iso = raw.includes('T') ? raw : raw.replace(' ', 'T');
  const normalized = hasTz ? iso : iso + (assumeUtc ? 'Z' : '-03:00');
  const ms = Date.parse(normalized);
  if (!Number.isFinite(ms)) return Date.now();
  return Math.min(ms, Date.now());
}

export function formatRelativePt(dateInput) {
  const ms = typeof dateInput === 'number' ? dateInput : normalizeDateMs(dateInput);
  const diffMin = Math.max(0, Math.round((Date.now() - ms) / 60000));
  if (diffMin < 2) return 'Agora mesmo';
  if (diffMin < 60) return `há ${diffMin} min`;
  const diffH = Math.round(diffMin / 60);
  if (diffH < 24) return `há ${diffH}h`;
  const dt = new Date(ms);
  const today = new Date();
  const yesterday = new Date(today.getTime() - 86400000);
  const hhmm = dt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  if (dt.toDateString() === yesterday.toDateString()) return `Ontem às ${hhmm}`;
  return dt.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ` às ${hhmm}`;
}

async function fetchWpSource(baseUrl, sourceName, sourceKey, categoryLabel) {
  try {
    const rows = await fetchJsonWithTimeout(
      `${baseUrl}/wp-json/wp/v2/posts?per_page=9&_fields=id,date,link,title,excerpt`
    );
    if (!Array.isArray(rows)) return [];
    return rows.map((p) => {
      const title = decodeHtmlEntities(p.title?.rendered || '');
      const summary = decodeHtmlEntities(p.excerpt?.rendered || '').slice(0, 230);
      const publishedMs = normalizeDateMs(p.date);
      return {
        id: `${sourceKey}-${p.id}`,
        title,
        summary,
        link: p.link,
        source: sourceName,
        sourceKey,
        category: categoryLabel,
        tags: detectNewsTopics(`${title} ${summary}`),
        publishedAt: new Date(publishedMs).toISOString(),
        publishedMs
      };
    });
  } catch {
    // Fallback to rss2json if direct WP endpoint fails
    try {
      const feed = await fetchJsonWithTimeout(
        `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(`${baseUrl}/feed/`)}`
      );
      return (feed.items || []).slice(0, 8).map((item, idx) => {
        const title = decodeHtmlEntities(item.title || '');
        const summary = decodeHtmlEntities(item.description || '').slice(0, 230);
        const publishedMs = normalizeDateMs(item.pubDate, true);
        return {
          id: `${sourceKey}-rss-${idx}-${publishedMs}`,
          title,
          summary,
          link: item.link,
          source: sourceName,
          sourceKey,
          category: categoryLabel,
          tags: detectNewsTopics(`${title} ${summary}`),
          publishedAt: new Date(publishedMs).toISOString(),
          publishedMs
        };
      });
    } catch {
      return [];
    }
  }
}

async function fetchAgenciaBrasilNews() {
  try {
    const feed = await fetchJsonWithTimeout(
      `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent('https://agenciabrasil.ebc.com.br/rss/meio-ambiente/feed.xml')}`
    );
    return (feed.items || []).slice(0, 10).map((item, idx) => {
      const title = decodeHtmlEntities(item.title || '');
      const summary = decodeHtmlEntities(item.description || '').slice(0, 230);
      const publishedMs = normalizeDateMs(item.pubDate, true);
      return {
        id: `agbrasil-${idx}-${publishedMs}`,
        title,
        summary,
        link: item.link,
        source: 'Agência Brasil',
        sourceKey: 'agbrasil',
        category: 'Clima & Meio Ambiente',
        tags: detectNewsTopics(`${title} ${summary}`),
        publishedAt: new Date(publishedMs).toISOString(),
        publishedMs
      };
    });
  } catch {
    return [];
  }
}

/**
 * Fetch real daily news from Brazilian outdoor, national park & environment portals.
 */
export async function fetchLiveTrailNews({ force = false } = {}) {
  if (!force) {
    const cached = readCache(NEWS_CACHE_KEY);
    if (cached && cached.length > 0) return cached;
  }

  const [altaMontanha, oeco, agenciaBrasil] = await Promise.all([
    fetchWpSource('https://altamontanha.com', 'AltaMontanha', 'altamontanha', 'Trilhas & Montanhismo'),
    fetchWpSource('https://oeco.org.br', '((o))eco', 'oeco', 'Parques & Conservação'),
    fetchAgenciaBrasilNews()
  ]);

  const seen = new Set();
  const merged = [...altaMontanha, ...oeco, ...agenciaBrasil]
    .filter((item) => {
      if (!item.title || !item.link) return false;
      const key = item.title.toLowerCase().slice(0, 64);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => b.publishedMs - a.publishedMs);

  if (merged.length > 0) {
    writeCache(NEWS_CACHE_KEY, merged);
  }
  return merged;
}

/**
 * Fetch official real-time INMET weather alerts across all 27 Brazilian states.
 */
export async function fetchLiveInmetAlerts({ force = false } = {}) {
  if (!force) {
    const cached = readCache(INMET_CACHE_KEY);
    if (cached) return cached;
  }

  try {
    const data = await fetchJsonWithTimeout('https://apiprevmet3.inmet.gov.br/avisos/ativos', 9000);
    const rawList = [...(data?.hoje || []), ...(data?.futuro || [])];
    const sevWeight = { 'Grande Perigo': 3, Perigo: 2, 'Perigo Potencial': 1 };

    const seen = new Set();
    const alerts = [];
    for (const a of rawList) {
      const statesList = String(a.estados || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const ufs = Array.from(
        new Set(
          statesList
            .map((name) => STATE_NAME_TO_UF[name.toLowerCase()] || name.slice(0, 2).toUpperCase())
            .filter(Boolean)
        )
      );
      const dedupeKey = `${a.descricao}|${a.severidade}|${ufs.sort().join(',')}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);

      const level =
        a.severidade === 'Grande Perigo'
          ? 'danger'
          : a.severidade === 'Perigo'
          ? 'orange'
          : 'warn';

      alerts.push({
        id: `inmet-${a.id || a.id_aviso || alerts.length}`,
        titulo: a.descricao || 'Aviso Meteorológico',
        severidade: a.severidade || 'Perigo Potencial',
        level,
        estadosTexto: statesList.join(', '),
        ufs,
        inicio: a.inicio || '',
        fim: a.fim || '',
        riscos: Array.isArray(a.riscos) ? a.riscos.filter(Boolean) : [],
        instrucoes: Array.isArray(a.instrucoes) ? a.instrucoes.filter(Boolean) : [],
        weight: sevWeight[a.severidade] || 1
      });
    }

    alerts.sort((a, b) => b.weight - a.weight);
    const top = alerts.slice(0, 12);
    writeCache(INMET_CACHE_KEY, top);
    return top;
  } catch {
    return [];
  }
}

function wmoToPt(code) {
  if (code === 0) return 'Céu limpo';
  if ([1, 2].includes(code)) return 'Sol entre nuvens';
  if (code === 3) return 'Nublado';
  if ([45, 48].includes(code)) return 'Neblina na serra';
  if ([51, 53, 55, 61].includes(code)) return 'Chuva leve';
  if ([63, 65, 80, 81, 82].includes(code)) return 'Chuva moderada/forte';
  if ([95, 96, 99].includes(code)) return 'Tempestade elétrica';
  return 'Tempo variável';
}

/**
 * Fetch real-time conditions & flash-flood (cabeça d'água) status for 12 Brazilian trail hubs in 1 fast call.
 */
export async function fetchLiveParksConditions({ force = false } = {}) {
  if (!force) {
    const cached = readCache(PARKS_CACHE_KEY);
    if (cached && cached.length > 0) return cached;
  }

  try {
    const lats = LIVE_PARK_HUBS.map((h) => h.lat).join(',');
    const lngs = LIVE_PARK_HUBS.map((h) => h.lng).join(',');
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lngs}` +
      `&current=temperature_2m,relative_humidity_2m,precipitation,rain,weather_code,wind_speed_10m` +
      `&daily=precipitation_sum,precipitation_probability_max,uv_index_max` +
      `&timezone=America/Sao_Paulo&forecast_days=2`;

    const res = await fetchJsonWithTimeout(url, 8500);
    const items = Array.isArray(res) ? res : [res];

    const bulletins = LIVE_PARK_HUBS.map((hub, idx) => {
      const entry = items[idx] || {};
      const cur = entry.current || {};
      const daily = entry.daily || {};
      const tempC = Math.round(Number(cur.temperature_2m ?? 24));
      const humidity = Math.round(Number(cur.relative_humidity_2m ?? 55));
      const windKmh = Math.round(Number(cur.wind_speed_10m ?? 10));
      const rainNowMm = Number(cur.precipitation ?? cur.rain ?? 0);
      const rainTodayMm = Number(daily.precipitation_sum?.[0] ?? 0);
      const rainProbToday = Math.round(Number(daily.precipitation_probability_max?.[0] ?? 0));
      const rainProbTomorrow = Math.round(Number(daily.precipitation_probability_max?.[1] ?? 0));
      const uvMax = Math.round(Number(daily.uv_index_max?.[0] ?? 6));
      const wmo = Number(cur.weather_code ?? 1);
      const conditionPt = wmoToPt(wmo);

      let statusLabel = 'Ideal p/ Trilha';
      let statusLevel = 'ideal';
      let safetyTip = 'Céu aberto ou estável — bom momento para trilhas e cachoeiras.';

      if (wmo >= 95 || rainNowMm >= 4 || rainTodayMm >= 22) {
        statusLabel = "Risco Cabeça d'Água";
        statusLevel = 'danger';
        safetyTip = 'Chuva intensa prevista ou em curso. Evite entrar em cânions e poços de rio hoje.';
      } else if (rainNowMm > 0.3 || rainProbToday >= 60 || rainTodayMm >= 8) {
        statusLabel = 'Atenção: Chuva Hoje';
        statusLevel = 'warn';
        safetyTip = 'Pedras escorregadias e risco de elevação do nível da água. Monitore as cabeceiras.';
      } else if (humidity <= 30 || tempC >= 33) {
        statusLabel = 'Calor / Baixa Umidade';
        statusLevel = 'warn';
        safetyTip = 'Leve no mínimo 2,5 L de água, saia antes das 8h e redobre proteção solar.';
      }

      return {
        ...hub,
        tempC,
        humidity,
        windKmh,
        rainNowMm: Number(rainNowMm.toFixed(1)),
        rainTodayMm: Number(rainTodayMm.toFixed(1)),
        rainProbToday,
        rainProbTomorrow,
        uvMax,
        conditionPt,
        statusLabel,
        statusLevel,
        safetyTip,
        updatedAt: new Date().toISOString()
      };
    });

    writeCache(PARKS_CACHE_KEY, bulletins);
    return bulletins;
  } catch {
    return [];
  }
}

/**
 * Cross-tab real-time event broadcaster so posts, likes, comments & chat sync live across open tabs.
 */
export function publishLiveCommunityEvent(type, payload = {}) {
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel('trilhas_brasil_live_v1');
      ch.postMessage({ type, payload, ts: Date.now() });
      ch.close();
    }
  } catch {
    // ignore unsupported environments
  }
}

export function subscribeLiveCommunityEvents(onEvent) {
  if (typeof BroadcastChannel === 'undefined') return () => {};
  try {
    const ch = new BroadcastChannel('trilhas_brasil_live_v1');
    ch.onmessage = (ev) => {
      if (ev?.data) onEvent(ev.data);
    };
    return () => ch.close();
  } catch {
    return () => {};
  }
}
