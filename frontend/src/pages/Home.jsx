import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Backpack,
  BadgeCheck,
  BedDouble,
  Camera,
  Clock,
  Cloud,
  CloudLightning,
  CloudRain,
  CloudSun,
  Compass,
  Droplets,
  ExternalLink,
  Footprints,
  Globe,
  Map as MapIcon,
  MapPin,
  Megaphone,
  Moon,
  Mountain,
  Newspaper,
  Radio,
  Route,
  Satellite,
  Search,
  ShieldAlert,
  Sparkles,
  Star,
  Sun,
  Sunrise,
  Sunset,
  Users
} from 'lucide-react';
import { trailAPI } from '../services/api';
import { BRAZIL_PHOTOS, REAL_PHOTOS } from '../data/goiasTrailsData';
import { GOIAS_STAYS, STAY_TYPE_LABELS, getGoogleMapsStaysSearchUrl } from '../data/goiasStaysData';
import { getStayRating } from '../data/reviewsGenerator';
import { formatDifficulty } from '../components/CategoryIcon';
import {
  detectUserLocationLive,
  fetchRealtimeWeather,
  haversineDistanceKm
} from '../services/geoAPIs';
import {
  fetchLiveInmetAlerts,
  fetchLiveTrailNews,
  formatRelativePt
} from '../services/liveFeedAPI';
import CerradoTerrain3D from '../components/CerradoTerrain3D';
import AmbientSoundToggle from '../components/AmbientSoundToggle';
import PartnerStayModal from '../components/PartnerStayModal';
import './Home.css';

const DIVERSE_SHOWCASE_IDS = [
  'salto-corumba',
  'morro-pai-inacio-ba',
  'trilha-dos-saltos',
  'cachoeira-casca-danta-mg',
  'canion-itaimbezinho-cambara-rs',
  'cataratas-do-iguacu-trilha-pr'
];

const WEATHER_HUBS = [
  { name: 'Salto Corumbá (GO)', lat: -15.8697, lng: -48.7798, region: 'corumba' },
  { name: 'Veadeiros (GO)', lat: -14.1318, lng: -47.5186, region: 'veadeiros' },
  { name: 'Diamantina (BA)', lat: -12.4586, lng: -41.4728, region: 'diamantina' },
  { name: 'Canastra (MG)', lat: -20.3086, lng: -46.5236, region: 'canastra' },
  { name: 'Urubici / Sul (SC)', lat: -28.1275, lng: -49.4767, region: 'sul_canions' },
  { name: 'Iguaçu (PR)', lat: -25.6953, lng: -54.4367, region: 'iguacu' }
];

const REGION_SHOWCASE = [
  {
    id: 'corumba',
    title: 'Salto Corumbá & Pirenópolis (GO)',
    subtitle: '7 Quedas, Gruta, Pico dos Pireneus & Abade',
    photo: REAL_PHOTOS.corumba,
    highlight: '25 trilhas & cachoeiras'
  },
  {
    id: 'veadeiros',
    title: 'Chapada dos Veadeiros (GO)',
    subtitle: 'Alto Paraíso, São Jorge, Vale da Lua & Kalunga',
    photo: REAL_PHOTOS.salto120,
    highlight: '38 saltos & cânions'
  },
  {
    id: 'diamantina',
    title: 'Chapada Diamantina (BA)',
    subtitle: 'Pai Inácio, Fumaça 340m, Vale do Pati & Buracão',
    photo: BRAZIL_PHOTOS.diamantinaPaiInacio,
    highlight: 'Ícone do Nordeste'
  },
  {
    id: 'canastra',
    title: 'Canastra, Capitólio & Mantiqueira',
    subtitle: "Casca d'Anta, Tabuleiro, Pedra do Baú & Caparaó",
    photo: BRAZIL_PHOTOS.cascaDantaMG,
    highlight: 'MG • SP • ES • RJ'
  },
  {
    id: 'sul_canions',
    title: 'Cânions do Sul & Iguaçu (RS/SC/PR)',
    subtitle: 'Itaimbezinho, Fortaleza, Urubici & Cataratas',
    photo: BRAZIL_PHOTOS.itaimbezinhoRS,
    highlight: 'Serra Geral & Sul'
  },
  {
    id: 'jalapao',
    title: 'Jalapão, Lençóis & Amazônia',
    subtitle: 'Fervedouros, Dunas, Monte Roraima & Noronha',
    photo: BRAZIL_PHOTOS.lencoisMA,
    highlight: 'Norte & Nordeste'
  }
];

const CORUMBA_TRAIL_LINKS = [
  { id: 'gruta-e-poco-rico-corumba', label: 'Gruta & Poço Rico' },
  { id: 'cachoeira-rasga-saia-corumba', label: 'Cachoeira Rasga-Saia' },
  { id: 'canion-e-cachoeira-do-ouro-corumba', label: 'Cânion do Ouro' },
  { id: 'trilha-bandeirantes-piri-corumba', label: 'Trilha dos Bandeirantes' }
];

function renderWeatherIcon(condition = '') {
  const c = condition.toLowerCase();
  if (c.includes('trovoada') || c.includes('tempestade')) return <CloudLightning size={18} />;
  if (c.includes('chuva')) return <CloudRain size={18} />;
  if (c.includes('nublado') && !c.includes('parcial')) return <Cloud size={18} />;
  if (c.includes('nuvens') || c.includes('parcial')) return <CloudSun size={18} />;
  return <Sun size={18} />;
}

const Home = () => {
  const navigate = useNavigate();
  const [featuredTrails, setFeaturedTrails] = useState([]);
  const [allCount, setAllCount] = useState(228);
  const [userPos, setUserPos] = useState(null);
  const [heroSearch, setHeroSearch] = useState('');
  const [hubWeather, setHubWeather] = useState([]);
  const [lightingMode, setLightingMode] = useState('dusk');
  const [partnerModalOpen, setPartnerModalOpen] = useState(false);
  const [liveNews, setLiveNews] = useState([]);
  const [inmetAlerts, setInmetAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHomeData();
    Promise.all(
      WEATHER_HUBS.map(async (hub) => {
        const w = await fetchRealtimeWeather(hub.lat, hub.lng).catch(() => null);
        return { ...hub, weather: w };
      })
    ).then((items) => setHubWeather(items));

    fetchLiveTrailNews().then((items) => setLiveNews(items.slice(0, 3))).catch(() => {});
    fetchLiveInmetAlerts().then((items) => setInmetAlerts(items.slice(0, 3))).catch(() => {});
  }, []);

  const loadHomeData = async () => {
    try {
      const trailsRes = await trailAPI.getAll();
      const all = trailsRes.data?.data || [];
      if (all.length > 0) setAllCount(all.length);

      const picked = DIVERSE_SHOWCASE_IDS.map((id) => all.find((t) => t._id === id)).filter(Boolean);
      setFeaturedTrails(picked.length >= 6 ? picked : all.slice(0, 6));
    } catch (error) {
      console.error('Error loading trails:', error);
    } finally {
      setLoading(false);
    }

    detectUserLocationLive()
      .then((loc) => setUserPos(loc))
      .catch(() => {});
  };

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const q = heroSearch.trim();
    if (q) {
      navigate(`/explorar?busca=${encodeURIComponent(q)}`);
    } else {
      navigate('/explorar');
    }
  };

  const features = [
    {
      icon: <Satellite size={26} strokeWidth={1.85} />,
      title: 'Satélite HD & Relevo 3D Realista',
      description: 'Globo 3D com Google Satélite Retina HD, relevo sombreado Hillshade, exagero 1x–3x e modo Cinema no celular.'
    },
    {
      icon: <Globe size={26} strokeWidth={1.85} />,
      title: 'Todos os 27 Estados do Brasil',
      description: '228+ trilhas curadas + busca ao vivo via OpenStreetMap Overpass & Photon em todos os 5.570 municípios brasileiros.'
    },
    {
      icon: <BedDouble size={26} strokeWidth={1.85} />,
      title: 'Hospedagens & Planejador',
      description: 'Pousadas, chalés e campings perto de cada cachoeira, roteiros multi-dia e calculadora Naismith.'
    },
    {
      icon: <ShieldAlert size={26} strokeWidth={1.85} />,
      title: 'Fotos Reais, Passaporte & SOS',
      description: 'Fotografias verificadas de cada parque, check-in no Passaporte Trilhas Brasil e painel SOS offline.'
    }
  ];

  return (
    <div className="home">
      {/* Cinematic 3D Cerrado Hero */}
      <section className={`hero lighting-${lightingMode}`}>
        <CerradoTerrain3D lightingMode={lightingMode} />
        <div className="hero-overlay"></div>

        <div className="container hero-content">
          {/* Interactive 3D Atmosphere & Cerrado Sound Controls */}
          <div className="hero-immersion-bar fade-in">
            <div className="hero-lighting-pills" role="group" aria-label="Atmosfera 3D do Cerrado">
              <button
                type="button"
                className={`lighting-pill ${lightingMode === 'dawn' ? 'active' : ''}`}
                onClick={() => setLightingMode('dawn')}
              >
                <Sunrise size={14} /> <span>Amanhecer</span>
              </button>
              <button
                type="button"
                className={`lighting-pill ${lightingMode === 'dusk' ? 'active' : ''}`}
                onClick={() => setLightingMode('dusk')}
              >
                <Sunset size={14} /> <span>Pôr do Sol</span>
              </button>
              <button
                type="button"
                className={`lighting-pill ${lightingMode === 'night' ? 'active' : ''}`}
                onClick={() => setLightingMode('night')}
              >
                <Moon size={14} /> <span>Noite</span>
              </button>
            </div>
            <AmbientSoundToggle />
          </div>

          <div className="hero-live-pill fade-in">
            <span className="live-dot"></span>
            <Compass size={14} />
            <span>
              Trilhas Brasil • {allCount}+ Trilhas &amp; Cachoeiras • 27 Estados • Google Earth 3D HD
            </span>
          </div>

          <h1 className="hero-title fade-in">
            Explore Todas as Trilhas do Brasil em 3D Real
          </h1>

          <p className="hero-subtitle fade-in">
            Salto Corumbá, Chapada dos Veadeiros, Chapada Diamantina, Serra da Canastra, Cânions do Sul, Cataratas do Iguaçu, Jalapão e Amazônia com gráficos 3D realistas e pousadas próximas
          </p>

          {/* Instant 3D Earth Search Bar */}
          <form onSubmit={handleHeroSearch} className="hero-search-form fade-in">
            <div className="hero-search-box">
              <Search size={18} />
              <input
                type="text"
                placeholder="Digite cachoeira, parque ou cidade (ex.: Salto Corumbá, Diamantina, Urubici, Canastra)..."
                value={heroSearch}
                onChange={(e) => setHeroSearch(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary hero-search-submit">
              <Globe size={17} />
              <span>Abrir no 3D</span>
            </button>
          </form>

          <div className="hero-quick-chips fade-in">
            <span>Atalhos 3D:</span>
            <Link to="/explorar?regiao=corumba" className="hero-quick-chip highlight">
              <Sparkles size={12} /> Salto Corumbá (GO)
            </Link>
            <Link to="/explorar?regiao=veadeiros" className="hero-quick-chip">Veadeiros (GO)</Link>
            <Link to="/explorar?regiao=diamantina" className="hero-quick-chip">Diamantina (BA)</Link>
            <Link to="/explorar?regiao=canastra" className="hero-quick-chip">Canastra (MG)</Link>
            <Link to="/explorar?regiao=sul_canions" className="hero-quick-chip">Cânions (RS/SC)</Link>
            <Link to="/explorar?regiao=iguacu" className="hero-quick-chip">Iguaçu (PR)</Link>
          </div>

          <div className="hero-actions fade-in">
            <Link to="/explorar" className="btn btn-primary btn-lg">
              <Satellite size={18} /> Explorar Brasil em 3D
            </Link>
            <Link to="/trilhas" className="btn btn-outline btn-lg">
              <MapIcon size={18} /> Catálogo ({allCount} Trilhas)
            </Link>
            <Link to="/planejar" className="btn btn-secondary btn-lg">
              <Backpack size={18} /> Planejar Expedição
            </Link>
          </div>

          {/* Glass Telemetry KPIs */}
          <div className="hero-kpi-strip fade-in">
            <div className="hero-kpi-card">
              <strong className="mono">{allCount}+</strong>
              <span>Trilhas &amp; cachoeiras curadas</span>
            </div>
            <div className="hero-kpi-card">
              <strong className="mono">27 UFs</strong>
              <span>Todos os estados do Brasil</span>
            </div>
            <div className="hero-kpi-card">
              <strong className="mono">3D HD</strong>
              <span>Relevo sombreado + Tour 3D</span>
            </div>
            <div className="hero-kpi-card">
              <strong className="mono">Hospedagens</strong>
              <span>Pousadas &amp; campings por local</span>
            </div>
          </div>
        </div>
      </section>

      {/* Live Cerrado Weather Strip (Horizontal Swipe on Mobile) */}
      {hubWeather.length > 0 && (
        <section className="weather-strip-section">
          <div className="container">
            <div className="weather-strip-header">
              <span className="weather-strip-badge">
                <Radio size={14} /> Clima Ao Vivo nas Regiões de Trilha (MET Norway / Open-Meteo)
              </span>
              <span className="mobile-swipe-hint">Deslize →</span>
            </div>
            <div className="weather-strip-grid">
              {hubWeather.map((hub) => (
                <Link key={hub.name} to={`/explorar?regiao=${hub.region}`} className="weather-hub-card">
                  <div className="weather-hub-icon">
                    {renderWeatherIcon(hub.weather?.conditionPt)}
                  </div>
                  <div className="weather-hub-info">
                    <strong>{hub.name}</strong>
                    <span>{hub.weather ? hub.weather.conditionPt : 'Tempo no Cerrado'}</span>
                  </div>
                  <div className="weather-hub-temp mono">
                    {hub.weather ? `${hub.weather.tempC}°C` : '--°C'}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Spotlight Section: Salto Corumbá (Corumbá de Goiás) */}
      <section className="corumba-spotlight-section">
        <div className="container">
          <div className="corumba-spotlight-card">
            <div className="corumba-spotlight-media">
              <img
                src={REAL_PHOTOS.corumba}
                alt="Salto Corumbá — Queda Principal de 50 metros em Corumbá de Goiás"
                className="corumba-main-photo"
              />
              <div className="corumba-media-thumbs">
                <img
                  src={REAL_PHOTOS.saltoCorumba2 || REAL_PHOTOS.corumbaCachoeira}
                  alt="Salto Corumbá — Cachoeira e Poços"
                  loading="lazy"
                />
                <img
                  src={REAL_PHOTOS.corumbaCachoeira}
                  alt="Gruta e Quedas do Salto Corumbá"
                  loading="lazy"
                />
              </div>
              <span className="corumba-photo-badge">
                <Camera size={12} /> Fotos Reais Verificadas • Corumbá de Goiás
              </span>
            </div>

            <div className="corumba-spotlight-body">
              <span className="corumba-eyebrow">
                <Sparkles size={13} /> Destaque Especial em Goiás
              </span>
              <h2>Salto Corumbá — Circuito das 7 Quedas e Gruta</h2>
              <p>
                A menos de 2h de Goiânia e Brasília pela BR-414, o complexo do Rio Corumbá reúne uma queda principal monumental de 50 metros, gruta natural, poços cristalinos, tirolesa e trilhas sombreadas perfeitas para um bate-volta ou fim de semana com Pirenópolis.
              </p>

              <div className="corumba-stats-row">
                <span>
                  <Droplets size={15} /> 7 Cachoeiras + Gruta
                </span>
                <span>
                  <Footprints size={15} /> 4.2 km (Fácil / Família)
                </span>
                <span>
                  <Mountain size={15} /> Queda de 50m • 980m alt.
                </span>
                <span>
                  <Star size={15} style={{ color: '#fbbf24', fill: '#fbbf24' }} /> 4.9 (420 avaliações)
                </span>
              </div>

              <div className="corumba-actions">
                <Link to="/explorar?regiao=corumba" className="btn btn-primary">
                  <Globe size={16} /> Sobrevoar Salto Corumbá em 3D
                </Link>
                <Link to="/trilhas/salto-corumba" className="btn btn-outline corumba-outline-btn">
                  <MapPin size={16} /> Ver Guia Completo
                </Link>
              </div>

              <div className="corumba-nearby-links">
                <small>Mais trilhas em Corumbá de Goiás:</small>
                <div className="corumba-nearby-chips">
                  {CORUMBA_TRAIL_LINKS.map((item) => (
                    <Link key={item.id} to={`/trilhas/${item.id}`} className="corumba-mini-chip">
                      {item.label} <ArrowRight size={12} />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Regions Bento Grid (Swipeable Carousel on Mobile) */}
      <section className="regions-bento-section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Sobrevoe o Brasil no Modo 3D</span>
              <h2 className="section-title" style={{ marginBottom: '0.35rem', textAlign: 'left' }}>
                Grandes Destinos Naturais do Brasil
              </h2>
              <p className="section-caption">
                Toque em qualquer destino para posicionar a câmera 3D diretamente sobre suas chapadas, cânions e cachoeiras
              </p>
            </div>
            <Link to="/explorar" className="view-all-link">
              Iniciar Tour Aéreo Brasil 3D <ArrowRight size={17} />
            </Link>
          </div>

          <div className="regions-bento-grid">
            {REGION_SHOWCASE.map((reg) => (
              <Link
                key={reg.id}
                to={`/explorar?regiao=${reg.id}`}
                className="region-bento-card"
                style={{ backgroundImage: `url(${reg.photo})` }}
              >
                <div className="region-bento-overlay" />
                <span className="region-bento-tag">{reg.highlight}</span>
                <div className="region-bento-body">
                  <h3>{reg.title}</h3>
                  <p>{reg.subtitle}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Trails Showcase (100% True Photos) */}
      <section className="featured-trails">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Curadoria com Fotos Reais</span>
              <h2 className="section-title" style={{ marginBottom: '0.35rem', textAlign: 'left' }}>
                Trilhas &amp; Cachoeiras Icônicas Verificadas
              </h2>
              <p className="section-caption">
                Fotografia real de cada atrativo combinada à captura aérea de satélite HD da coordenada exata
              </p>
            </div>
            <Link to="/trilhas" className="view-all-link">
              Ver todas as {allCount} trilhas <ArrowRight size={17} />
            </Link>
          </div>

          {loading ? (
            <div className="loading-container">
              <div className="spinner"></div>
              <p className="loading-text">Carregando trilhas...</p>
            </div>
          ) : (
            <div className="trails-grid">
              {featuredTrails.map((trail) => {
                const coords = trail.localizacao?.coordenadas?.coordinates;
                const distKm =
                  userPos && coords
                    ? haversineDistanceKm(userPos.lat, userPos.lng, coords[1], coords[0]).toFixed(0)
                    : null;

                return (
                  <Link key={trail._id} to={`/trilhas/${trail._id}`} className="trail-card card">
                    <div
                      className="trail-image"
                      style={{
                        backgroundImage: `url(${trail.fotos?.[0] || trail.foto_satelite})`
                      }}
                    >
                      {trail.foto_satelite && (
                        <div className="trail-sat-pip" title="Vista aérea de satélite real desta coordenada">
                          <img src={trail.foto_satelite} alt={`Satélite ${trail.nome}`} loading="lazy" />
                          <span>SAT</span>
                        </div>
                      )}
                      <div className="trail-badges">
                        <span className={`badge badge-${getDifficultyColor(trail.dificuldade)}`}>
                          {formatDifficulty(trail.dificuldade)}
                        </span>
                        <span className="badge badge-dark">
                          {trail.foto_verificada ? (
                            <>
                              <Camera size={11} /> Foto Real
                            </>
                          ) : (
                            <>
                              <Satellite size={11} /> Satélite HD
                            </>
                          )}
                        </span>
                        {distKm && (
                          <span className="badge badge-dark">{distKm} km de você</span>
                        )}
                      </div>
                    </div>

                    <div className="trail-content">
                      <h3 className="trail-name">{trail.nome}</h3>
                      <p className="trail-location">
                        <MapPin size={14} />
                        <span>
                          {trail.localizacao.municipio}, {trail.localizacao.estado} • {trail.localizacao.regiao}
                        </span>
                      </p>
                      <div className="trail-stats">
                        <span>
                          <Footprints size={14} /> {trail.extensao_km} km
                        </span>
                        <span>
                          <Clock size={14} /> {trail.tempo_estimado_horas}h
                        </span>
                        <span>
                          <Star size={14} style={{ color: '#f59e0b', fill: '#f59e0b' }} />{' '}
                          {(trail.estatisticas?.media_avaliacoes || 4.8).toFixed(1)}{' '}
                          <small style={{ opacity: 0.72 }}>({trail.estatisticas?.total_avaliacoes || 48})</small>
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Hospedagens & Pousadas Perto das Cachoeiras (Atração de Clientes & Parceiros) */}
      <section className="stays-showcase-section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Hospedagem &amp; Roteiro Completo</span>
              <h2 className="section-title" style={{ marginBottom: '0.35rem', textAlign: 'left' }}>
                Onde Ficar Perto das Cachoeiras do Brasil
              </h2>
              <p className="section-caption">
                Cada cachoeira e trilha já traz pousadas, chalés e campings próximos — conectando trilheiros diretamente aos negócios locais
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setPartnerModalOpen(true)}
            >
              <Megaphone size={16} /> Anunciar minha Pousada / Camping
            </button>
          </div>

          <div className="stays-home-grid">
            {GOIAS_STAYS.filter((s) =>
              [
                'stay-salto-corumba-hotel',
                'stay-sao-jorge-pousadas',
                'stay-diamantina-capao-lencois',
                'stay-canions-cambara-urubici'
              ].includes(s.id)
            ).map((stay) => {
              const sRate = getStayRating(stay);
              return (
                <div key={stay.id} className="stay-home-card card">
                  <div className="stay-home-top">
                    <span className="stay-type-pill">
                      <BedDouble size={13} /> {STAY_TYPE_LABELS[stay.tipo] || stay.tipo}
                    </span>
                    <span className="stay-price-pill mono">
                      ★ {sRate.rating.toFixed(1)} ({sRate.count}) • {stay.faixaPreco}
                    </span>
                  </div>
                  {stay.destaqueParceiro && (
                    <span className="stay-partner-badge">
                      <BadgeCheck size={13} /> {stay.destaqueParceiro}
                    </span>
                  )}
                  <h3>{stay.nome}</h3>
                  <p className="stay-home-dist">
                    <MapPin size={13} /> {stay.municipio}, {stay.estado || 'GO'} • {stay.distanciaAprox}
                  </p>
                  <ul className="stay-highlights-list">
                    {stay.destaques.map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                  </ul>
                  <div className="stay-home-actions">
                    <Link
                      to={`/trilhas/${stay.trilhasProximas?.[0] || 'salto-corumba'}?tab=stays`}
                      className="btn btn-primary btn-sm"
                    >
                      Ver Cachoeira &amp; Estadia
                    </Link>
                    <a
                      href={getGoogleMapsStaysSearchUrl(stay.googleMapsQuery)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline btn-sm stay-maps-btn"
                    >
                      <ExternalLink size={13} /> Maps
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Live Daily Trail News & Official INMET Alerts Strip */}
      <section className="home-live-news-section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">
                <Radio size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                Ao Vivo Hoje no Brasil • Atualizado Diariamente
              </span>
              <h2 className="section-title">Notícias de Trilhas &amp; Alertas INMET no Fórum</h2>
              <p className="section-subtitle">
                Cobertura ao vivo de parques nacionais, montanhismo, clima e alertas oficiais do INMET para sua segurança
              </p>
            </div>
            <div className="home-live-news-ctas">
              <Link to="/forum?tab=noticias" className="btn btn-primary btn-sm">
                <Newspaper size={15} /> Abrir Notícias Ao Vivo
              </Link>
              <Link to="/forum?tab=parques" className="btn btn-outline btn-sm home-parks-btn">
                <CloudSun size={15} /> Boletim 12 Polos
              </Link>
            </div>
          </div>

          {inmetAlerts.length > 0 && (
            <Link to="/forum?tab=noticias" className="home-inmet-ticker">
              <span className="home-inmet-badge">
                <ShieldAlert size={14} /> INMET AO VIVO ({inmetAlerts.length})
              </span>
              <span className="home-inmet-text">
                {inmetAlerts[0].severidade}: {inmetAlerts[0].titulo} ({inmetAlerts[0].ufs.slice(0, 6).join(', ')})
              </span>
              <ArrowRight size={15} />
            </Link>
          )}

          <div className="home-news-grid">
            {liveNews.length === 0 ? (
              <div className="card home-news-placeholder">
                <p>Sincronizando notícias ao vivo de AltaMontanha, ((o))eco e Agência Brasil...</p>
                <Link to="/forum?tab=noticias" className="btn btn-primary btn-sm">
                  Acessar Central Ao Vivo
                </Link>
              </div>
            ) : (
              liveNews.map((item) => (
                <article key={item.id} className="card home-news-card">
                  <div className="home-news-meta">
                    <span className="home-news-source">{item.source}</span>
                    <span className="mono home-news-time">{formatRelativePt(item.publishedMs)}</span>
                  </div>
                  <h3>
                    <a href={item.link} target="_blank" rel="noopener noreferrer">
                      {item.title}
                    </a>
                  </h3>
                  {item.summary && <p>{item.summary.slice(0, 145)}...</p>}
                  <div className="home-news-footer">
                    <a href={item.link} target="_blank" rel="noopener noreferrer" className="home-news-link">
                      <ExternalLink size={13} /> Ler matéria
                    </a>
                    <Link to="/forum?tab=noticias" className="home-news-link forum">
                      Ver no Fórum <ArrowRight size={13} />
                    </Link>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Open Geolocation Stack Features */}
      <section className="features">
        <div className="container">
          <div className="features-header-center">
            <span className="section-eyebrow">Arquitetura Aberta &amp; Mobile-First</span>
            <h2 className="section-title">Tecnologia 3D Gratuita para Trilheiros do Brasil</h2>
          </div>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card card">
                <div className="feature-icon-box">{feature.icon}</div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA & Emergency Readiness Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2 className="cta-title">Pronto para sua próxima expedição pelo Brasil?</h2>
            <p className="cta-text">
              Monte seu roteiro multi-dia, encontre pousadas perto das cachoeiras, compare trilhas lado a lado, grave GPX e leve o painel SOS no bolso.
            </p>
            <div className="cta-actions">
              <Link to="/explorar" className="btn btn-primary btn-lg">
                <Globe size={18} /> Abrir Brasil Earth 3D
              </Link>
              <Link to="/planejar" className="btn btn-secondary btn-lg">
                <Backpack size={18} /> Planejador de Expedição
              </Link>
              <Link to="/gravar" className="btn btn-outline btn-lg cta-outline-btn">
                <Route size={18} /> Gravar GPS / GPX
              </Link>
              <Link to="/emergencia" className="btn btn-outline btn-lg cta-sos-btn">
                <ShieldAlert size={18} /> Painel SOS Brasil
              </Link>
            </div>
          </div>
        </div>
      </section>
      <PartnerStayModal
        isOpen={partnerModalOpen}
        onClose={() => setPartnerModalOpen(false)}
        defaultTrailName="Salto Corumbá / Cachoeiras de Goiás"
        defaultCity="Corumbá de Goiás"
      />
    </div>
  );
};

const getDifficultyColor = (difficulty) => {
  const colors = {
    facil: 'success',
    moderada: 'warning',
    dificil: 'danger',
    muito_dificil: 'danger'
  };
  return colors[difficulty] || 'info';
};

export default Home;
