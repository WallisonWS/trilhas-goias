import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  Clock,
  Cloud,
  CloudLightning,
  CloudRain,
  CloudSun,
  Compass,
  Footprints,
  Globe,
  Map as MapIcon,
  MapPin,
  Mountain,
  Radio,
  Route,
  Satellite,
  Search,
  ShieldAlert,
  Star,
  Sun,
  Users
} from 'lucide-react';
import { trailAPI } from '../services/api';
import { REAL_PHOTOS } from '../data/goiasTrailsData';
import { formatDifficulty } from '../components/CategoryIcon';
import {
  detectUserLocationLive,
  fetchGoiasMunicipalities,
  fetchRealtimeWeather,
  haversineDistanceKm
} from '../services/geoAPIs';
import CerradoTerrain3D from '../components/CerradoTerrain3D';
import './Home.css';

const DIVERSE_SHOWCASE_IDS = [
  'trilha-dos-saltos',
  'vale-da-lua',
  'pico-dos-pireneus',
  'salto-do-itiquira',
  'gruta-terra-ronca-i-ii',
  'santa-barbara-kalunga'
];

const WEATHER_HUBS = [
  { name: 'Alto Paraíso', lat: -14.1318, lng: -47.5186, region: 'veadeiros' },
  { name: 'Pirenópolis', lat: -15.852, lng: -48.958, region: 'pireneus' },
  { name: 'Formosa', lat: -15.3672, lng: -47.4525, region: 'itiquira' },
  { name: 'Caldas Novas', lat: -17.7847, lng: -48.6656, region: 'caldas' },
  { name: 'Goiânia', lat: -16.6869, lng: -49.2648, region: 'goiania' }
];

const REGION_SHOWCASE = [
  {
    id: 'veadeiros',
    title: 'Chapada dos Veadeiros',
    subtitle: 'Alto Paraíso, São Jorge & Cavalcante',
    photo: REAL_PHOTOS.salto120,
    highlight: '26 trilhas e saltos'
  },
  {
    id: 'pireneus',
    title: 'Pirenópolis & Pireneus',
    subtitle: 'Morro Cabeludo, Abade & Vagafogo',
    photo: REAL_PHOTOS.pireneus,
    highlight: '14 cachoeiras & picos'
  },
  {
    id: 'itiquira',
    title: 'Formosa & Salto do Itiquira',
    subtitle: 'Quedas gigantes, Bisnau e dolinas',
    photo: REAL_PHOTOS.itiquira,
    highlight: '10 roteiros do Planalto'
  },
  {
    id: 'terraronca',
    title: 'Terra Ronca & Mambaí',
    subtitle: 'Cânions, rios subterrâneos e grutas',
    photo: REAL_PHOTOS.terraRonca,
    highlight: '10 cavernas & cânions'
  },
  {
    id: 'caldas',
    title: 'Águas Quentes & PESCAN',
    subtitle: 'Serra de Caldas Novas e Lagoa Santa',
    photo: REAL_PHOTOS.caldasNovas,
    highlight: '7 trilhas ao sul'
  },
  {
    id: 'emas',
    title: 'Emas, Paraúna & Araguaia',
    subtitle: 'Sudoeste, Torres de arenito e praias',
    photo: REAL_PHOTOS.pontePedraGo,
    highlight: '13 rotas clássicas'
  }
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
  const [allCount, setAllCount] = useState(92);
  const [totalMunicipalities, setTotalMunicipalities] = useState(246);
  const [userPos, setUserPos] = useState(null);
  const [heroSearch, setHeroSearch] = useState('');
  const [hubWeather, setHubWeather] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHomeData();
    Promise.all(
      WEATHER_HUBS.map(async (hub) => {
        const w = await fetchRealtimeWeather(hub.lat, hub.lng).catch(() => null);
        return { ...hub, weather: w };
      })
    ).then((items) => setHubWeather(items));
  }, []);

  const loadHomeData = async () => {
    try {
      const [trailsRes, muns] = await Promise.all([
        trailAPI.getAll(),
        fetchGoiasMunicipalities().catch(() => [])
      ]);
      const all = trailsRes.data?.data || [];
      if (all.length > 0) setAllCount(all.length);
      if (Array.isArray(muns) && muns.length > 0) {
        setTotalMunicipalities(muns.length);
      }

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
      title: 'Satélite Maps & Earth 3D',
      description: 'Globo 3D interativo com Google Satélite Híbrido, Esri Maxar HD, curvas Hillshade e Street View integrado.'
    },
    {
      icon: <Globe size={26} strokeWidth={1.85} />,
      title: 'Tempo Real em Todo Goiás',
      description: `Descoberta ao vivo via OpenStreetMap Overpass & Photon nos ${totalMunicipalities} municípios do IBGE.`
    },
    {
      icon: <Mountain size={26} strokeWidth={1.85} />,
      title: 'Altimetria DEM & Clima Ao Vivo',
      description: 'Perfil altimétrico Copernicus DEM 90m, previsão MET Norway ao vivo e gravação GPS com exportação GPX.'
    },
    {
      icon: <ShieldAlert size={26} strokeWidth={1.85} />,
      title: 'Imagens Verdadeiras & SOS',
      description: 'Fotos reais verificadas de cada local ou captura HD de satélite da coordenada exata, além de botão SOS.'
    }
  ];

  return (
    <div className="home">
      {/* Cinematic 3D Cerrado Hero */}
      <section className="hero">
        <CerradoTerrain3D />
        <div className="hero-overlay"></div>

        <div className="container hero-content">
          <div className="hero-live-pill fade-in">
            <span className="live-dot"></span>
            <Compass size={14} />
            <span>
              {allCount} Trilhas Curadas • Globo Google Earth 3D • {totalMunicipalities} Cidades IBGE
            </span>
          </div>

          <h1 className="hero-title fade-in">
            Explore Todas as Trilhas de Goiás em 3D Real
          </h1>

          <p className="hero-subtitle fade-in">
            Chapada dos Veadeiros, Serra dos Pireneus, Itiquira, Terra Ronca, Caldas Novas e Emas com fotos reais verificadas, relevo 3D e busca ao vivo
          </p>

          {/* Instant 3D Earth Search Bar */}
          <form onSubmit={handleHeroSearch} className="hero-search-form fade-in">
            <div className="hero-search-box">
              <Search size={18} />
              <input
                type="text"
                placeholder="Digite cidade, cachoeira ou parque (ex.: Alto Paraíso, Pirenópolis, Itiquira)..."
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
            <Link to="/explorar?regiao=veadeiros" className="hero-quick-chip">Chapada dos Veadeiros</Link>
            <Link to="/explorar?regiao=pireneus" className="hero-quick-chip">Pirenópolis</Link>
            <Link to="/explorar?regiao=itiquira" className="hero-quick-chip">Salto do Itiquira</Link>
            <Link to="/explorar?regiao=terraronca" className="hero-quick-chip">Terra Ronca</Link>
          </div>

          <div className="hero-actions fade-in">
            <Link to="/explorar" className="btn btn-primary btn-lg">
              <Satellite size={18} /> Explorar em 3D (Google Earth)
            </Link>
            <Link to="/trilhas" className="btn btn-outline btn-lg">
              <MapIcon size={18} /> Catálogo ({allCount} Trilhas)
            </Link>
            <Link to="/gravar" className="btn btn-secondary btn-lg">
              <Route size={18} /> Gravar GPS / GPX
            </Link>
          </div>

          {/* Glass Telemetry KPIs */}
          <div className="hero-kpi-strip fade-in">
            <div className="hero-kpi-card">
              <strong className="mono">{allCount}+</strong>
              <span>Trilhas documentadas em Goiás</span>
            </div>
            <div className="hero-kpi-card">
              <strong className="mono">{totalMunicipalities}</strong>
              <span>Municípios cobertos via IBGE</span>
            </div>
            <div className="hero-kpi-card">
              <strong className="mono">3D DEM</strong>
              <span>Globo + Relevo Copernicus/Terrarium</span>
            </div>
            <div className="hero-kpi-card">
              <strong className="mono">100% Real</strong>
              <span>Fotos do local ou Satélite HD</span>
            </div>
          </div>
        </div>
      </section>

      {/* Live Cerrado Weather Strip */}
      {hubWeather.length > 0 && (
        <section className="weather-strip-section">
          <div className="container">
            <div className="weather-strip-header">
              <span className="weather-strip-badge">
                <Radio size={14} /> Clima Ao Vivo nas Regiões de Trilha (MET Norway / Open-Meteo)
              </span>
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

      {/* Interactive Regions Bento Grid */}
      <section className="regions-bento-section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Sobrevoe Goiás no Modo 3D</span>
              <h2 className="section-title" style={{ marginBottom: '0.35rem', textAlign: 'left' }}>
                Regiões Naturais do Estado de Goiás
              </h2>
              <p className="section-caption">
                Clique em qualquer região para posicionar a câmera 3D diretamente sobre suas serras, cavernas e cachoeiras
              </p>
            </div>
            <Link to="/explorar" className="view-all-link">
              Iniciar Tour Aéreo 3D <ArrowRight size={17} />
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
                Trilhas Icônicas com Imagens Verificadas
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
                          <Star size={14} /> {(trail.estatisticas?.media_avaliacoes || 4.8).toFixed(1)}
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

      {/* Open Geolocation Stack Features */}
      <section className="features">
        <div className="container">
          <div className="features-header-center">
            <span className="section-eyebrow">Arquitetura Aberta em Tempo Real</span>
            <h2 className="section-title">Tecnologia Espacial Gratuita para o Cerrado</h2>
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
            <h2 className="cta-title">Pronto para explorar qualquer município de Goiás?</h2>
            <p className="cta-text">
              Descubra cachoeiras ao vivo via OpenStreetMap, trace rotas a pé, baixe GPX offline e leve o painel SOS no bolso.
            </p>
            <div className="cta-actions">
              <Link to="/explorar" className="btn btn-primary btn-lg">
                <Globe size={18} /> Abrir Google Earth 3D
              </Link>
              <Link to="/register" className="btn btn-secondary btn-lg">
                <Users size={18} /> Criar Conta Grátis
              </Link>
              <Link to="/emergencia" className="btn btn-outline btn-lg cta-sos-btn">
                <ShieldAlert size={18} /> Painel SOS Goiás
              </Link>
            </div>
          </div>
        </div>
      </section>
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
