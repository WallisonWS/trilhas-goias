import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FaHiking,
  FaMap,
  FaUsers,
  FaShieldAlt,
  FaArrowRight,
  FaSatellite,
  FaRoute,
  FaGlobeAmericas
} from 'react-icons/fa';
import { trailAPI } from '../services/api';
import {
  detectUserLocationLive,
  fetchGoiasMunicipalities,
  haversineDistanceKm
} from '../services/geoAPIs';
import CerradoTerrain3D from '../components/CerradoTerrain3D';
import './Home.css';

const DIVERSE_SHOWCASE_IDS = [
  'vale-da-lua',
  'pico-dos-pireneus',
  'salto-do-itiquira',
  'caverna-angelica-terra-ronca',
  'parque-serra-caldas',
  'parque-nacional-emas'
];

const Home = () => {
  const [featuredTrails, setFeaturedTrails] = useState([]);
  const [totalMunicipalities, setTotalMunicipalities] = useState(246);
  const [userPos, setUserPos] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHomeData();
  }, []);

  const loadHomeData = async () => {
    try {
      const [trailsRes, muns] = await Promise.all([
        trailAPI.getAll(),
        fetchGoiasMunicipalities().catch(() => [])
      ]);
      const all = trailsRes.data?.data || [];
      if (Array.isArray(muns) && muns.length > 0) {
        setTotalMunicipalities(muns.length);
      }

      const picked = DIVERSE_SHOWCASE_IDS.map((id) => all.find((t) => t._id === id)).filter(Boolean);
      if (picked.length >= 6) {
        setFeaturedTrails(picked);
      } else {
        setFeaturedTrails(all.slice(0, 6));
      }
    } catch (error) {
      console.error('Error loading trails:', error);
    } finally {
      setLoading(false);
    }

    detectUserLocationLive()
      .then((loc) => setUserPos(loc))
      .catch(() => {});
  };

  const features = [
    {
      icon: <FaSatellite />,
      title: 'Satélite Maps & Earth',
      description: 'Camadas reais do Google Satélite Híbrido, Esri Maxar e acesso direto em 3D no Google Earth.'
    },
    {
      icon: <FaGlobeAmericas />,
      title: 'Tempo Real em Todo Goiás',
      description: `Descoberta ao vivo via OpenStreetMap Overpass/Photon nos ${totalMunicipalities} municípios do IBGE.`
    },
    {
      icon: <FaHiking />,
      title: 'GPS, Altimetria e Clima',
      description: 'Perfil altimétrico Copernicus DEM 90m, clima ao vivo no Cerrado e gravação GPS com exportação GPX.'
    },
    {
      icon: <FaShieldAlt />,
      title: 'Comunidade & SOS',
      description: 'Fotos reais geotagueadas de Goiás, relatos no fórum e botão de emergência com envio de coordenadas.'
    }
  ];

  return (
    <div className="home">
      {/* Hero Section com animação 3D em Three.js */}
      <section className="hero">
        <CerradoTerrain3D />
        <div className="hero-overlay"></div>
        <div className="container hero-content">
          <div className="hero-live-pill fade-in">
            <span className="live-dot"></span>
            56+ Trilhas em Todo Goiás • Modo Google Earth 3D • {totalMunicipalities} Municípios IBGE
          </div>
          <h1 className="hero-title fade-in">
            Explore Todas as Trilhas de Goiás
          </h1>
          <p className="hero-subtitle fade-in">
            Chapada dos Veadeiros, Pireneus, Itiquira, Terra Ronca, Caldas Novas, Emas e Araguaia em relevo 3D com busca ao vivo
          </p>
          <div className="hero-actions fade-in">
            <Link to="/explorar" className="btn btn-primary btn-lg">
              <FaSatellite /> Explorar em 3D (Google Earth)
            </Link>
            <Link to="/trilhas" className="btn btn-outline btn-lg">
              <FaMap /> Catálogo & Tempo Real
            </Link>
            <Link to="/gravar" className="btn btn-secondary btn-lg">
              <FaRoute /> Gravar GPS / GPX
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="container">
          <h2 className="section-title">Tecnologia Aberta para o Cerrado Goiano</h2>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card card">
                <div className="feature-icon">{feature.icon}</div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Trails */}
      <section className="featured-trails">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title" style={{ marginBottom: '0.25rem', textAlign: 'left' }}>
                Trilhas em Destaque por Região de Goiás
              </h2>
              <p className="section-caption">
                Fotos reais de Goiás acompanhadas de captura aérea de satélite das coordenadas exatas
              </p>
            </div>
            <Link to="/trilhas" className="view-all-link">
              Ver todas e buscar ao vivo <FaArrowRight />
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
                        <div className="trail-sat-pip" title="Vista aérea de satélite real da coordenada">
                          <img src={trail.foto_satelite} alt={`Satélite ${trail.nome}`} loading="lazy" />
                          <span>SAT</span>
                        </div>
                      )}
                      <div className="trail-badges">
                        <span className={`badge badge-${getDifficultyColor(trail.dificuldade)}`}>
                          {trail.dificuldade}
                        </span>
                        {distKm && (
                          <span className="badge badge-dark">{distKm} km de você</span>
                        )}
                      </div>
                    </div>
                    <div className="trail-content">
                      <h3 className="trail-name">{trail.nome}</h3>
                      <p className="trail-location">
                        📍 {trail.localizacao.municipio}, {trail.localizacao.estado} • {trail.localizacao.regiao}
                      </p>
                      <div className="trail-stats">
                        <span>🥾 {trail.extensao_km}km</span>
                        <span>⏱️ {trail.tempo_estimado_horas}h</span>
                        <span>⭐ {trail.estatisticas.media_avaliacoes.toFixed(1)}</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2 className="cta-title">Explore qualquer cidade de Goiás em tempo real</h2>
            <p className="cta-text">
              Busque trilhas e cachoeiras em todos os {totalMunicipalities} municípios, veja imagens reais de satélite e trace rotas a pé pelo Cerrado.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/explorar" className="btn btn-primary btn-lg">
                <FaMap /> Abrir Mapa Ao Vivo
              </Link>
              <Link to="/register" className="btn btn-secondary btn-lg">
                <FaUsers /> Criar Conta Grátis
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
