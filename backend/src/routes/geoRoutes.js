import express from 'express';

const router = express.Router();

let cachedMunicipalities = { ts: 0, data: [] };

const FREE_PROVIDERS = [
  { name: 'IBGE Localidades (GO = 52)', endpoint: 'https://servicodados.ibge.gov.br/api/v1/localidades/estados/52/municipios', purpose: '246 municípios de Goiás', keyRequired: false },
  { name: 'Esri World Imagery', endpoint: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer', purpose: 'Tiles e capturas aéreas de satélite', keyRequired: false },
  { name: 'Google Satélite / Híbrido', endpoint: 'https://mt1.google.com/vt/lyrs=y', purpose: 'Camada satélite + ruas e Google Earth 3D', keyRequired: false },
  { name: 'Photon Komoot (OSM)', endpoint: 'https://photon.komoot.io/api/', purpose: 'Busca em tempo real em Goiás', keyRequired: false },
  { name: 'Overpass OSM', endpoint: 'https://overpass-api.de/api/interpreter', purpose: 'Trilhas e cachoeiras em área visível', keyRequired: false },
  { name: 'Wikimedia Commons GeoSearch', endpoint: 'https://commons.wikimedia.org/w/api.php', purpose: 'Fotos reais geotagueadas em Goiás', keyRequired: false },
  { name: 'MET Norway & Open-Meteo', endpoint: 'https://api.met.no/weatherapi/locationforecast/2.0/compact', purpose: 'Clima ao vivo e elevação Copernicus DEM', keyRequired: false },
  { name: 'OSRM Foot Routing', endpoint: 'https://routing.openstreetmap.de/routed-foot/route/v1/foot/', purpose: 'Rota a pé até o início da trilha', keyRequired: false }
];

router.get('/providers', (req, res) => {
  res.json({ success: true, count: FREE_PROVIDERS.length, data: FREE_PROVIDERS });
});

router.get('/municipalities', async (req, res) => {
  try {
    if (cachedMunicipalities.data.length > 0 && Date.now() - cachedMunicipalities.ts < 86400000) {
      return res.json({ success: true, cached: true, count: cachedMunicipalities.data.length, data: cachedMunicipalities.data });
    }
    const resp = await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados/52/municipios');
    if (!resp.ok) throw new Error(`IBGE HTTP ${resp.status}`);
    const raw = await resp.json();
    const names = raw.map((m) => m.nome).filter(Boolean).sort((a, b) => a.localeCompare(b, 'pt-BR'));
    cachedMunicipalities = { ts: Date.now(), data: names };
    return res.json({ success: true, cached: false, count: names.length, data: names });
  } catch (error) {
    return res.status(502).json({ success: false, message: 'Falha ao consultar IBGE', error: error.message });
  }
});

router.get('/weather', async (req, res) => {
  const lat = Number(req.query.lat || -14.1318);
  const lng = Number(req.query.lng || -47.5186);

  try {
    const metResp = await fetch(
      `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${lat.toFixed(4)}&lon=${lng.toFixed(4)}`,
      { headers: { 'User-Agent': 'TrilhasDeGoias/2.0 (https://wallisonws.github.io/trilhas-goias/)' } }
    );
    if (metResp.ok) {
      const json = await metResp.json();
      const first = json?.properties?.timeseries?.[0];
      const details = first?.data?.instant?.details;
      if (details) {
        return res.json({
          success: true,
          provider: 'met.no',
          data: {
            tempC: Math.round(details.air_temperature),
            humidity: Math.round(details.relative_humidity),
            windKmh: Math.round((details.wind_speed || 0) * 3.6)
          }
        });
      }
    }

    const omResp = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lng.toFixed(4)}&current=temperature_2m,relative_humidity_2m,wind_speed_10m`
    );
    if (omResp.ok) {
      const om = await omResp.json();
      return res.json({
        success: true,
        provider: 'open-meteo',
        data: {
          tempC: Math.round(om.current.temperature_2m),
          humidity: Math.round(om.current.relative_humidity_2m),
          windKmh: Math.round(om.current.wind_speed_10m)
        }
      });
    }

    return res.status(503).json({ success: false, message: 'Provedores meteorológicos indisponíveis no momento' });
  } catch (error) {
    return res.status(502).json({ success: false, message: 'Erro ao consultar clima ao vivo', error: error.message });
  }
});

export default router;
