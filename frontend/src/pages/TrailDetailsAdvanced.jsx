import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { MapContainer, TileLayer, Polyline, Marker, Popup } from 'react-leaflet';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  BadgeCheck,
  BedDouble,
  Camera,
  CheckCircle2,
  Clock,
  CloudSun,
  Compass,
  Download,
  Droplets,
  ExternalLink,
  Footprints,
  Globe,
  Heart,
  Info,
  MapPin,
  Megaphone,
  Mountain,
  Navigation,
  Phone,
  Play,
  Printer,
  Route,
  Satellite,
  Share2,
  Shield,
  Sparkles,
  Star,
  TrendingUp,
  Wind
} from 'lucide-react';
import { formatDifficulty } from '../components/CategoryIcon';
import PartnerStayModal from '../components/PartnerStayModal';
import FieldSafetyCard from '../components/FieldSafetyCard';
import { trailAPI, reviewAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { GOIAS_TRAILS, buildGPXXml, triggerGPXDownload } from '../data/goiasTrailsData';
import { computeRatingBreakdown, getStayRating } from '../data/reviewsGenerator';
import { subscribeLiveCommunityEvents } from '../services/liveFeedAPI';
import {
  STAY_TYPE_LABELS,
  getBookingSearchUrl,
  getGoogleMapsStaysSearchUrl,
  getStaysForTrail
} from '../data/goiasStaysData';
import {
  MAP_LAYERS,
  WAYMARKED_HIKING_OVERLAY,
  detectUserLocationLive,
  fetchFootRouteOSRM,
  fetchNearbyStaysOSM,
  fetchNearbyWikimediaPhotos,
  fetchRealTrailGeometryOSM,
  fetchRealtimeElevationProfile,
  fetchRealtimeWeather,
  getGoogleEarthUrl,
  getGoogleMapsDirUrl,
  getGoogleMapsEmbedUrl,
  getGoogleStreetViewUrl,
  getSatelliteSnapshotUrl
} from '../services/geoAPIs';
import './TrailDetailsAdvanced.css';

const TrailDetailsAdvanced = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { isAuthenticated, loginAsDemo } = useAuth();
  const { lang, t } = useLanguage();
  const [trail, setTrail] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(() => searchParams.get('tab') || 'overview');
  const [isFavorite, setIsFavorite] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [osmStays, setOsmStays] = useState([]);
  const [loadingOsmStays, setLoadingOsmStays] = useState(false);
  const [partnerModalOpen, setPartnerModalOpen] = useState(false);

  const [elevationData, setElevationData] = useState([]);
  const [elevationStats, setElevationStats] = useState({
    minElevation: 1000,
    maxElevation: 1280,
    gain: 250,
    loss: 210,
    source: 'Calculando altitude...'
  });

  const [weather, setWeather] = useState(null);
  const [wikimediaPhotos, setWikimediaPhotos] = useState([]);
  const [mapViewMode, setMapViewMode] = useState('leaflet');
  const [leafletLayerKey, setLeafletLayerKey] = useState('google_hybrid');
  const [osrmRoute, setOsrmRoute] = useState(null);
  const [osrmStatus, setOsrmStatus] = useState('');
  const [osmPaths, setOsmPaths] = useState([]);
  const [loadingOsmPaths, setLoadingOsmPaths] = useState(false);

  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewForm, setReviewForm] = useState({ avaliacao: 5, quando: 'Esta semana', comentario: '', dicas: '' });
  const [reviewSort, setReviewSort] = useState('recent');
  const [reviewStarFilter, setReviewStarFilter] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && ['overview', 'map', 'elevation', 'photos', 'stays', 'reviews'].includes(tabParam)) {
      setActiveTab(tabParam);
    } else {
      setActiveTab('overview');
    }
    loadTrailData();
    try {
      const favs = JSON.parse(localStorage.getItem('tg_favorites') || '[]');
      setIsFavorite(favs.includes(id));
      const done = JSON.parse(localStorage.getItem('tg_completed_trails') || '[]');
      setIsCompleted(done.includes(id));
    } catch {
      setIsFavorite(false);
      setIsCompleted(false);
    }
    const unsub = subscribeLiveCommunityEvents((ev) => {
      if (ev.type === 'review_added' && ev.payload?.trailId === id) {
        reviewAPI.getTrailReviews(id).then((r) => setReviews(r.data?.data || [])).catch(() => {});
      }
    });
    return unsub;
  }, [id, searchParams]);

  const loadTrailData = async () => {
    try {
      setLoading(true);
      const [trailRes, reviewsRes] = await Promise.all([
        trailAPI.getById(id),
        reviewAPI.getTrailReviews(id, { limit: 10 })
      ]);

      const tData = trailRes.data?.data;
      setTrail(tData);
      setReviews(reviewsRes.data?.data || []);

      if (tData) {
        const coords = tData.localizacao?.coordenadas?.coordinates;
        const lng = coords?.[0] ?? -47.5186;
        const lat = coords?.[1] ?? -14.1318;
        const pts = tData.rota && tData.rota.length > 0 ? tData.rota : [[lat, lng]];

        fetchRealtimeWeather(lat, lng).then((w) => setWeather(w)).catch(() => {});
        fetchNearbyWikimediaPhotos(lat, lng, tData.nome)
          .then((pics) => setWikimediaPhotos(pics))
          .catch(() => {});
        setLoadingOsmStays(true);
        fetchNearbyStaysOSM(lat, lng, 20000)
          .then((stays) => setOsmStays(stays))
          .catch(() => setOsmStays([]))
          .finally(() => setLoadingOsmStays(false));
        setLoadingOsmPaths(true);
        fetchRealTrailGeometryOSM(lat, lng, 1800)
          .then((paths) => {
            const safePaths = paths || [];
            setOsmPaths(safePaths);
            if ((!tData.rota || tData.rota.length < 10) && safePaths.length > 0) {
              const footpaths = safePaths.filter((p) => p.highway !== 'track' && p.points?.length >= 3);
              const best = [...(footpaths.length ? footpaths : safePaths)].sort(
                (a, b) => (b.points?.length || 0) - (a.points?.length || 0)
              )[0];
              if (best?.points?.length >= 3) {
                fetchRealtimeElevationProfile(best.points, tData.desnivel_metros, tData.extensao_km)
                  .then((profile) => {
                    setElevationData(profile.points);
                    setElevationStats({
                      minElevation: profile.minElevation,
                      maxElevation: profile.maxElevation,
                      gain: profile.gain,
                      loss: profile.loss,
                      source: profile.source
                    });
                  })
                  .catch(() => {});
              }
            }
          })
          .catch(() => setOsmPaths([]))
          .finally(() => setLoadingOsmPaths(false));
        fetchRealtimeElevationProfile(pts, tData.desnivel_metros, tData.extensao_km)
          .then((profile) => {
            setElevationData(profile.points);
            setElevationStats({
              minElevation: profile.minElevation,
              maxElevation: profile.maxElevation,
              gain: profile.gain,
              loss: profile.loss,
              source: profile.source
            });
          })
          .catch(() => {});
      }
    } catch (error) {
      console.error('Error loading trail:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (difficulty) => {
    const colors = {
      facil: '#059669',
      moderada: '#d97706',
      dificil: '#dc2626',
      muito_dificil: '#991b1b'
    };
    return colors[difficulty] || '#475569';
  };

  const handleToggleFavorite = () => {
    const next = !isFavorite;
    setIsFavorite(next);
    try {
      const favs = JSON.parse(localStorage.getItem('tg_favorites') || '[]');
      const updated = next ? Array.from(new Set([...favs, id])) : favs.filter((f) => f !== id);
      localStorage.setItem('tg_favorites', JSON.stringify(updated));
    } catch {
      // Ignore storage errors
    }
  };

  const handleToggleCompleted = () => {
    const next = !isCompleted;
    setIsCompleted(next);
    try {
      const done = JSON.parse(localStorage.getItem('tg_completed_trails') || '[]');
      const updated = next ? Array.from(new Set([...done, id])) : done.filter((d) => d !== id);
      localStorage.setItem('tg_completed_trails', JSON.stringify(updated));
    } catch {
      // Ignore storage errors
    }
  };

  const handleDownloadGPX = () => {
    if (!trail) return;
    const bestOsm = [...osmPaths].sort((a, b) => (b.points?.length || 0) - (a.points?.length || 0))[0];
    const pts =
      trail.rota && trail.rota.length >= 10
        ? trail.rota
        : bestOsm?.points?.length > 1
        ? bestOsm.points
        : [[trail.localizacao.coordenadas.coordinates[1], trail.localizacao.coordenadas.coordinates[0]]];
    const xml = buildGPXXml(trail.nome, pts, trail.descricao);
    triggerGPXDownload(trail.nome, xml);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: trail.nome, text: trail.descricao, url: window.location.href });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore
    }
  };

  const handleTraceOSRM = async () => {
    if (!trail?.localizacao?.coordenadas?.coordinates) return;
    const [lng, lat] = trail.localizacao.coordenadas.coordinates;
    setOsrmStatus('Calculando rota a pé real via OSRM...');
    const userLoc = await detectUserLocationLive();
    const res = await fetchFootRouteOSRM([userLoc.lat, userLoc.lng], [lat, lng]);
    if (res) {
      setOsrmRoute(res);
      setOsrmStatus(`Rota a pé OSRM: ${res.distanceKm} km (~${res.durationMin} min) desde ${userLoc.city}`);
    } else {
      setOsrmStatus('Trecho rural sem malha contínua OSRM — utilize Google Maps Rotas ou GPX.');
    }
  };

  const handleCreateReview = async (e) => {
    e.preventDefault();
    if (!reviewForm.comentario.trim()) return;
    if (!isAuthenticated) loginAsDemo();
    await reviewAPI.create({
      trilha_id: trail._id,
      avaliacao: Number(reviewForm.avaliacao),
      quando: reviewForm.quando || 'Hoje',
      comentario: reviewForm.comentario,
      dicas: reviewForm.dicas,
      recomenda: true
    });
    setReviewForm({ avaliacao: 5, quando: 'Esta semana', comentario: '', dicas: '' });
    setShowReviewForm(false);
    const revRes = await reviewAPI.getTrailReviews(trail._id);
    setReviews(revRes.data?.data || []);
  };

  const handleToggleReviewLike = async (reviewId) => {
    await reviewAPI.toggleLike(reviewId);
    const revRes = await reviewAPI.getTrailReviews(trail._id);
    setReviews(revRes.data?.data || []);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Carregando trilha...</p>
      </div>
    );
  }

  if (!trail) {
    return (
      <div className="page">
        <div className="container">
          <h1>Trilha não encontrada</h1>
          <Link to="/trilhas" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Voltar ao Catálogo
          </Link>
        </div>
      </div>
    );
  }

  const coords = trail.localizacao?.coordenadas?.coordinates || [-47.5186, -14.1318];
  const lng = coords[0];
  const lat = coords[1];
  const heroBg = trail.fotos?.[0] || trail.foto_satelite || getSatelliteSnapshotUrl(lat, lng, 0.008);
  const satCloseUrl = getSatelliteSnapshotUrl(lat, lng, 0.0065, 960, 540);
  const satWideUrl = getSatelliteSnapshotUrl(lat, lng, 0.025, 960, 540);
  const activeLayer = MAP_LAYERS[leafletLayerKey] || MAP_LAYERS.google_hybrid;

  const similarTrails = GOIAS_TRAILS.filter((t) => t._id !== trail._id)
    .sort((a, b) => {
      const sameMunA = a.localizacao?.municipio === trail.localizacao?.municipio ? 2 : 0;
      const sameMunB = b.localizacao?.municipio === trail.localizacao?.municipio ? 2 : 0;
      const sameUfA = (a.localizacao?.estado || 'GO') === (trail.localizacao?.estado || 'GO') ? 1 : 0;
      const sameUfB = (b.localizacao?.estado || 'GO') === (trail.localizacao?.estado || 'GO') ? 1 : 0;
      const scoreDiff = sameMunB + sameUfB - (sameMunA + sameUfA);
      if (scoreDiff !== 0) return scoreDiff;
      const ca = a.localizacao?.coordenadas?.coordinates;
      const cb = b.localizacao?.coordenadas?.coordinates;
      const da = ca ? Math.hypot(ca[1] - lat, ca[0] - lng) : 999;
      const db = cb ? Math.hypot(cb[1] - lat, cb[0] - lng) : 999;
      return da - db;
    })
    .slice(0, 3);

  const shareText = encodeURIComponent(
    `Confira ${trail.nome} (${trail.localizacao?.municipio}/${trail.localizacao?.estado || 'GO'}) no Trilhas Brasil: ${window.location.href}`
  );
  const recommendedStays = getStaysForTrail(trail);
  const ratingSummary = computeRatingBreakdown(trail, reviews);
  const displayedReviews = [...reviews]
    .filter((r) => (reviewStarFilter > 0 ? Number(r.avaliacao) === reviewStarFilter : true))
    .sort((a, b) => {
      if (reviewSort === 'likes') return (b.likes || 0) - (a.likes || 0);
      if (reviewSort === 'rating') return (b.avaliacao || 0) - (a.avaliacao || 0);
      return Date.parse(b.createdAt || 0) - Date.parse(a.createdAt || 0);
    });

  return (
    <div className="trail-details-advanced">
      {/* Hero Section */}
      <div
        className="trail-hero"
        style={{
          backgroundImage: `linear-gradient(rgba(6,19,12,0.34), rgba(6,19,12,0.78)), url(${heroBg})`
        }}
      >
        <div className="container">
          <motion.div
            className="trail-hero-content"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="trail-breadcrumb">
              <Link to="/trilhas">{t('detail.trailsCrumb')}</Link> /{' '}
              <Link to={`/trilhas?municipio=${encodeURIComponent(trail.localizacao.municipio)}`}>
                {trail.localizacao.municipio}
              </Link>{' '}
              / {trail.nome}
            </div>

            <h1 className="trail-title">{trail.nome}</h1>

            <div className="trail-meta">
              <span className="trail-location">
                <MapPin size={15} /> {trail.localizacao.municipio}, {trail.localizacao.estado}
              </span>
              <span className="trail-type">{trail.tipo}</span>
              <span className="trail-difficulty" style={{ backgroundColor: getDifficultyColor(trail.dificuldade) }}>
                {formatDifficulty(trail.dificuldade, lang)}
              </span>
              <span className="trail-location">
                {trail.foto_verificada ? (
                  <>
                    <Camera size={14} /> {t('detail.realPhoto')}
                  </>
                ) : (
                  <>
                    <Satellite size={14} /> {t('detail.satPhoto')}
                  </>
                )}
              </span>
              {trail.caminho_veadeiros && (
                <span className="trail-badge-special">Caminho dos Veadeiros</span>
              )}
            </div>

            <div className="trail-quick-stats">
              <div className="quick-stat">
                <Footprints size={26} />
                <div>
                  <strong>{trail.extensao_km} km</strong>
                  <span>{t('detail.distance')}</span>
                </div>
              </div>
              <div className="quick-stat">
                <Clock size={26} />
                <div>
                  <strong>{trail.tempo_estimado_horas}h</strong>
                  <span>{t('detail.duration')}</span>
                </div>
              </div>
              <div className="quick-stat">
                <Mountain size={26} />
                <div>
                  <strong>{elevationStats.gain || trail.desnivel_metros}m</strong>
                  <span>{t('detail.elevation')}</span>
                </div>
              </div>
              <button
                type="button"
                className="quick-stat quick-stat-clickable"
                onClick={() => setActiveTab('reviews')}
                title={t('detail.reviewsTitle')}
              >
                <Star size={26} />
                <div>
                  <strong>{ratingSummary.average.toFixed(1)}</strong>
                  <span>{ratingSummary.totalCount} {t('detail.reviewsCount')}</span>
                </div>
              </button>
            </div>

            <div className="trail-actions">
              <Link to={`/trilhas/${trail._id}/mapa`} className="btn btn-primary btn-lg">
                <Play size={16} /> {t('detail.startTrail')}
              </Link>
              <button
                type="button"
                className={`btn btn-lg ${isCompleted ? 'btn-completed-checkin' : 'btn-outline'}`}
                onClick={handleToggleCompleted}
              >
                <CheckCircle2 size={16} /> {isCompleted ? t('detail.completed') : t('detail.markDone')}
              </button>
              <button type="button" className="btn btn-outline btn-lg" onClick={handleDownloadGPX}>
                <Download size={16} /> {t('detail.downloadGpx')}
              </button>
              <a
                href={getGoogleEarthUrl(lat, lng)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-lg"
              >
                <Globe size={16} /> Google Earth 3D
              </a>
              <a
                href={getGoogleMapsDirUrl(lat, lng)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-lg"
              >
                <Navigation size={16} /> Google Maps
              </a>
              <button type="button" className="btn btn-icon-only" onClick={handleToggleFavorite} title="Favoritar trilha">
                <Heart size={18} className={isFavorite ? 'favorited' : ''} />
              </button>
              <button
                type="button"
                className="btn btn-icon-only"
                onClick={handleShare}
                title={copiedLink ? 'Link copiado!' : 'Compartilhar'}
              >
                <Share2 size={18} />
              </button>
              <button type="button" className="btn btn-icon-only" onClick={() => window.print()} title="Imprimir resumo">
                <Printer size={18} />
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Main Content */}
      <div className="trail-content">
        <div className="container">
          <div className="trail-layout">
            {/* Left Column - Main Content */}
            <div className="trail-main">
              {/* Tabs with Spring Glide Indicator */}
              <div className="trail-tabs" role="tablist">
                {[
                  { id: 'overview', label: t('detail.tabOverview') },
                  { id: 'map', label: t('detail.tabMap') },
                  { id: 'elevation', label: t('detail.tabElevation') },
                  { id: 'photos', label: `${t('detail.tabPhotos')} (${(trail.fotos?.length || 0) + wikimediaPhotos.length})` },
                  { id: 'stays', label: `${t('detail.tabStays')} (${recommendedStays.length + osmStays.length})` },
                  { id: 'reviews', label: `${t('detail.tabReviews')} (${ratingSummary.totalCount})` }
                ].map((tabItem) => (
                  <button
                    key={tabItem.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tabItem.id}
                    className={`tab ${activeTab === tabItem.id ? 'active' : ''}`}
                    onClick={() => setActiveTab(tabItem.id)}
                  >
                    <span>{tabItem.label}</span>
                    {activeTab === tabItem.id && (
                      <motion.span
                        layoutId="trailTabUnderline"
                        className="trail-tab-spring-bar"
                        transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                      />
                    )}
                  </button>
                ))}
              </div>

              <div className="tab-content">
                {activeTab === 'overview' && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="overview-content">
                    {lang !== 'pt' && (
                      <div
                        className="card"
                        style={{
                          background: 'linear-gradient(135deg, #ecfdf5 0%, #f0f9ff 100%)',
                          border: '1px solid #a7f3d0',
                          marginBottom: '1rem'
                        }}
                      >
                        <h3 style={{ marginBottom: '0.35rem', color: '#065f46' }}>
                          <Globe size={18} /> {t('detail.visitorTipTitle')}
                        </h3>
                        <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: 1.55, color: '#1e293b' }}>
                          {t('detail.visitorTipBody', {
                            city: trail.localizacao?.municipio || 'Brasil',
                            state: trail.localizacao?.estado || 'BR',
                            biome: trail.bioma || 'Brasil',
                            diff: formatDifficulty(trail.dificuldade, lang),
                            km: trail.extensao_km,
                            gain: elevationStats.gain || trail.desnivel_metros || 120,
                            signal: t(`signal.${trail.seguranca?.nivel_sinal || 'fraco'}`)
                          })}
                        </p>
                      </div>
                    )}
                    <div className="card">
                      <h2>{t('detail.aboutTrail')}</h2>
                      <p className="trail-description">{trail.descricao}</p>
                    </div>

                    <div className="stats-grid">
                      <div className="stat-card card">
                        <TrendingUp size={28} className="stat-icon" />
                        <h3>Altimetria Real ({elevationStats.source.includes('DEM') ? 'Copernicus DEM' : 'Estimativa'})</h3>
                        <div className="stat-items">
                          <div className="stat-item">
                            <span>Distância</span>
                            <strong>{trail.extensao_km} km</strong>
                          </div>
                          <div className="stat-item">
                            <span>Desnível Positivo</span>
                            <strong>{elevationStats.gain} m</strong>
                          </div>
                          <div className="stat-item">
                            <span>Altitude Máxima</span>
                            <strong>{elevationStats.maxElevation} m</strong>
                          </div>
                          <div className="stat-item">
                            <span>Altitude Mínima</span>
                            <strong>{elevationStats.minElevation} m</strong>
                          </div>
                        </div>
                      </div>

                      <div className="stat-card card">
                        <CloudSun size={28} className="stat-icon" />
                        <h3>Clima em Tempo Real &amp; Época</h3>
                        <div className="stat-items">
                          <div className="stat-item">
                            <span>Agora</span>
                            <strong>
                              {weather ? `${weather.tempC}°C (${weather.conditionPt})` : trail.clima?.temperatura_media || '21-28°C'}
                            </strong>
                          </div>
                          <div className="stat-item">
                            <span>Umidade / Vento</span>
                            <strong>{weather ? `${weather.humidity}% • ${weather.windKmh} km/h` : 'Sazonal'}</strong>
                          </div>
                          <div className="stat-item">
                            <span>Melhor Época</span>
                            <strong>{trail.clima?.melhor_epoca || 'Ano todo'}</strong>
                          </div>
                          <div className="stat-item">
                            <span>Bioma</span>
                            <strong>{trail.bioma}</strong>
                          </div>
                        </div>
                        {weather?.alert && <p className="weather-alert-inline">{weather.alert}</p>}
                      </div>
                    </div>

                    <FieldSafetyCard
                      trail={trail}
                      lat={lat}
                      lng={lng}
                      weather={weather}
                      elevationGain={elevationStats.gain}
                    />

                    {trail.seguranca && (
                      <div className="card safety-card">
                        <h2>
                          <AlertTriangle size={20} /> Informações de Segurança
                        </h2>

                        <div className="safety-grid">
                          <div className="safety-item">
                            <h4>Nível de Sinal</h4>
                            <span className={`signal-badge signal-${trail.seguranca.nivel_sinal}`}>
                              {trail.seguranca.nivel_sinal}
                            </span>
                          </div>

                          {trail.seguranca.riscos && trail.seguranca.riscos.length > 0 && (
                            <div className="safety-item">
                              <h4>Riscos</h4>
                              <ul>
                                {trail.seguranca.riscos.map((risco, idx) => (
                                  <li key={idx}>{risco}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {trail.seguranca.precaucoes && trail.seguranca.precaucoes.length > 0 && (
                            <div className="safety-item">
                              <h4>Precauções</h4>
                              <ul>
                                {trail.seguranca.precaucoes.map((precaucao, idx) => (
                                  <li key={idx}>{precaucao}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {trail.seguranca.fauna_local && trail.seguranca.fauna_local.length > 0 && (
                            <div className="safety-item">
                              <h4>Fauna Local</h4>
                              <div className="fauna-tags">
                                {trail.seguranca.fauna_local.map((animal, idx) => (
                                  <span key={idx} className="fauna-tag">
                                    {animal}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {trail.pontos_apoio && trail.pontos_apoio.length > 0 && (
                      <div className="card">
                        <h2>Pontos de Apoio</h2>
                        <div className="support-points">
                          {trail.pontos_apoio.map((ponto, idx) => (
                            <div key={idx} className="support-point">
                              <div className="support-icon">
                                {ponto.tipo === 'guia' && <Compass size={22} />}
                                {ponto.tipo === 'pousada' && <MapPin size={22} />}
                                {ponto.tipo === 'abastecimento' && <Droplets size={22} />}
                                {ponto.tipo === 'primeiros_socorros' && <Shield size={22} />}
                                {ponto.tipo === 'apoio' && <Info size={22} />}
                              </div>
                              <div className="support-info">
                                <h4>{ponto.nome}</h4>
                                <p>{ponto.descricao}</p>
                                {ponto.contato && (
                                  <a href={`tel:${ponto.contato}`} className="support-contact">
                                    <Phone size={14} /> {ponto.contato}
                                  </a>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Quick Preview of Nearby Stays right inside Overview */}
                    <div className="card stays-overview-card">
                      <div className="stays-overview-head">
                        <div>
                          <h2>
                            <BedDouble size={20} /> Onde Ficar Perto de {trail.nome}
                          </h2>
                          <p>Pousadas, chalés e campings próximos em {trail.localizacao.municipio} e região</p>
                        </div>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => setActiveTab('stays')}
                        >
                          Ver Todas ({recommendedStays.length + osmStays.length})
                        </button>
                      </div>
                      <div className="stays-mini-grid">
                        {recommendedStays.slice(0, 2).map((stay) => {
                          const sRate = getStayRating(stay);
                          return (
                            <div key={stay.id} className="stay-mini-card">
                              <div className="stay-mini-top-row">
                                <span className="stay-badge-type">{STAY_TYPE_LABELS[stay.tipo] || stay.tipo}</span>
                                <span className="stay-rating-mini mono">
                                  <Star size={12} className="star-filled" /> {sRate.rating.toFixed(1)} ({sRate.count})
                                </span>
                                <span className="stay-badge-price mono">{stay.faixaPreco}</span>
                              </div>
                              <h4>{stay.nome}</h4>
                              <p>{stay.distanciaAprox}</p>
                              <div className="stay-mini-links">
                                <a
                                  href={getGoogleMapsStaysSearchUrl(stay.googleMapsQuery, lat, lng)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  <ExternalLink size={13} /> Google Maps
                                </a>
                                <a
                                  href={getBookingSearchUrl(stay.bookingQuery || trail.localizacao.municipio)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  <BedDouble size={13} /> Ver Diárias
                                </a>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Community Reviews Highlight Preview right inside Overview */}
                    <div className="card overview-reviews-card">
                      <div className="stays-overview-head">
                        <div>
                          <h2>
                            <Star size={20} className="star-filled" /> Avaliações de Trilheiros ({ratingSummary.average.toFixed(1)} ★ • {ratingSummary.totalCount})
                          </h2>
                          <p>Relatos reais recentes de quem já percorreu {trail.nome}</p>
                        </div>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => setActiveTab('reviews')}
                        >
                          Ver Todas &amp; Avaliar
                        </button>
                      </div>
                      <div className="overview-reviews-preview-grid">
                        {reviews.slice(0, 2).map((rev) => (
                          <div key={rev._id} className="overview-review-mini">
                            <div className="overview-rev-head">
                              <img src={rev.usuario_id?.foto_perfil} alt={rev.usuario_id?.nome} />
                              <div>
                                <strong>{rev.usuario_id?.nome}</strong>
                                <small>{rev.quando || new Date(rev.createdAt).toLocaleDateString('pt-BR')}</small>
                              </div>
                              <span className="overview-rev-stars mono">
                                <Star size={12} className="star-filled" /> {rev.avaliacao}.0
                              </span>
                            </div>
                            <p>{rev.comentario}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'map' && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="map-content">
                    <div className="card" style={{ marginBottom: '1rem', padding: '1rem' }}>
                      <div className="map-mode-toolbar">
                        <div className="map-mode-group">
                          <button
                            type="button"
                            className={`btn btn-sm ${mapViewMode === 'leaflet' ? 'btn-primary' : 'btn-outline'}`}
                            onClick={() => setMapViewMode('leaflet')}
                          >
                            <Satellite size={15} /> Mapa Interativo (Leaflet)
                          </button>
                          <button
                            type="button"
                            className={`btn btn-sm ${mapViewMode === 'google_embed' ? 'btn-primary' : 'btn-outline'}`}
                            onClick={() => setMapViewMode('google_embed')}
                          >
                            <Globe size={15} /> Google Maps Satélite
                          </button>
                          <a
                            href={getGoogleStreetViewUrl(lat, lng)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-sm btn-outline"
                          >
                            <ExternalLink size={15} /> Street View 360°
                          </a>
                        </div>

                        {mapViewMode === 'leaflet' && (
                          <div className="map-layer-chips">
                            {['google_hybrid', 'esri_sat', 'topo', 'osm'].map((k) => (
                              <button
                                key={k}
                                type="button"
                                className={`layer-chip-btn ${leafletLayerKey === k ? 'active' : ''}`}
                                onClick={() => setLeafletLayerKey(k)}
                              >
                                {MAP_LAYERS[k].shortLabel}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      {osrmStatus && <p className="osrm-status-msg">{osrmStatus}</p>}
                      <div
                        className={`gps-safety-strip ${
                          loadingOsmPaths ? 'loading' : osmPaths.length > 0 ? 'verified' : 'waypoint-only'
                        }`}
                      >
                        <Shield size={15} />
                        <span>
                          {loadingOsmPaths
                            ? t('detail.gpsLoading')
                            : osmPaths.length > 0
                            ? t('detail.gpsVerified', { count: osmPaths.length, lat: lat.toFixed(5), lng: lng.toFixed(5) })
                            : t('detail.gpsWaypointOnly', { lat: lat.toFixed(5), lng: lng.toFixed(5) })}
                        </span>
                      </div>
                    </div>

                    <div className="map-container-advanced">
                      {mapViewMode === 'google_embed' ? (
                        <iframe
                          title={`Google Maps Satélite - ${trail.nome}`}
                          src={getGoogleMapsEmbedUrl(lat, lng, 'k', 15)}
                          style={{ width: '100%', height: '580px', border: 0 }}
                          loading="lazy"
                          referrerPolicy="no-referrer-when-downgrade"
                        />
                      ) : (
                        <MapContainer center={[lat, lng]} zoom={15} maxZoom={19} style={{ height: '580px', width: '100%' }}>
                          <TileLayer
                            key={activeLayer.id}
                            url={activeLayer.url}
                            subdomains={activeLayer.subdomains || ['a', 'b', 'c']}
                            attribution={activeLayer.attribution}
                            maxNativeZoom={activeLayer.maxNativeZoom || 16}
                            maxZoom={activeLayer.maxZoom || 19}
                          />
                          {activeLayer.labelsUrl && (
                            <TileLayer url={activeLayer.labelsUrl} maxNativeZoom={16} maxZoom={19} zIndex={5} />
                          )}
                          <TileLayer
                            url={WAYMARKED_HIKING_OVERLAY.url}
                            opacity={0.82}
                            maxNativeZoom={17}
                            maxZoom={19}
                            zIndex={6}
                          />

                          {osmPaths.map((p) => (
                            <Polyline
                              key={p.id}
                              positions={p.points}
                              color={p.highway === 'track' ? '#38bdf8' : '#10b981'}
                              weight={p.highway === 'track' ? 3.2 : 4.5}
                              opacity={p.highway === 'track' ? 0.84 : 0.94}
                              dashArray={p.highway === 'track' ? '6 6' : undefined}
                            >
                              <Popup>
                                <strong>{p.name}</strong>
                                <br />
                                Trilha real OpenStreetMap ({p.points.length} pontos GPS)
                              </Popup>
                            </Polyline>
                          ))}

                          {trail.rota && trail.rota.length >= 10 && (
                            <Polyline positions={trail.rota} color="#f59e0b" weight={5} opacity={0.95} />
                          )}
                          {osrmRoute?.coordinates && (
                            <Polyline
                              positions={osrmRoute.coordinates}
                              color="#0ea5e9"
                              weight={4}
                              dashArray="8 6"
                            />
                          )}

                          <Marker position={[lat, lng]}>
                            <Popup>
                              <strong>{trail.nome}</strong>
                              <br />
                              {trail.localizacao.municipio}, {trail.localizacao.estado || 'GO'}
                              <br />
                              <small>
                                GPS verificado: {lat.toFixed(5)}, {lng.toFixed(5)}
                              </small>
                            </Popup>
                          </Marker>
                        </MapContainer>
                      )}

                      <div className="map-controls">
                        <Link to={`/trilhas/${trail._id}/mapa`} className="map-control-btn">
                          <Route size={15} /> Abrir Tela Cheia
                        </Link>
                        <button type="button" className="map-control-btn" onClick={handleTraceOSRM}>
                          <Navigation size={15} /> Rota a Pé (OSRM)
                        </button>
                        <button type="button" className="map-control-btn" onClick={handleDownloadGPX}>
                          <Download size={15} /> Baixar GPX Offline
                        </button>
                        <a
                          href={getGoogleEarthUrl(lat, lng)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="map-control-btn"
                        >
                          <Globe size={15} /> Abrir no Google Earth 3D
                        </a>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'elevation' && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="elevation-content">
                    <div className="card">
                      <h2>Perfil de Elevação Real</h2>
                      <p className="elev-source-note">Fonte altimétrica: {elevationStats.source}</p>
                      <ResponsiveContainer width="100%" height={300}>
                        <AreaChart data={elevationData}>
                          <defs>
                            <linearGradient id="colorElevation" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#059669" stopOpacity={0.8} />
                              <stop offset="95%" stopColor="#059669" stopOpacity={0.1} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis
                            dataKey="distance"
                            label={{ value: 'Distância (km)', position: 'insideBottom', offset: -5 }}
                          />
                          <YAxis label={{ value: 'Elevação (m)', angle: -90, position: 'insideLeft' }} />
                          <Tooltip />
                          <Area
                            type="monotone"
                            dataKey="elevation"
                            stroke="#059669"
                            fillOpacity={1}
                            fill="url(#colorElevation)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>

                      <div className="elevation-stats">
                        <div className="elev-stat">
                          <span>Ganho de Elevação</span>
                          <strong>{elevationStats.gain} m</strong>
                        </div>
                        <div className="elev-stat">
                          <span>Perda de Elevação</span>
                          <strong>{elevationStats.loss} m</strong>
                        </div>
                        <div className="elev-stat">
                          <span>Elevação Máxima</span>
                          <strong>{elevationStats.maxElevation} m</strong>
                        </div>
                        <div className="elev-stat">
                          <span>Elevação Mínima</span>
                          <strong>{elevationStats.minElevation} m</strong>
                        </div>
                      </div>
                    </div>

                    <div className="card">
                      <h2>Análise de Inclinação (%)</h2>
                      <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={elevationData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="distance" />
                          <YAxis />
                          <Tooltip />
                          <Line type="monotone" dataKey="grade" stroke="#d97706" strokeWidth={2} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'photos' && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="photos-content">
                    <div className="photos-header">
                      <h2>
                        <Satellite size={20} /> Capturas Aéreas de Satélite (Maps / Earth)
                      </h2>
                      <a
                        href={getGoogleEarthUrl(lat, lng)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-primary btn-sm"
                      >
                        <Globe size={15} /> Explorar em 3D no Google Earth
                      </a>
                    </div>

                    <div className="photos-grid" style={{ marginBottom: '2rem' }}>
                      <div className="photo-item">
                        <img src={satCloseUrl} alt={`${trail.nome} - Satélite zoom próximo`} />
                        <div className="photo-caption-bar">Satélite Zoom Próximo ({lat.toFixed(4)}, {lng.toFixed(4)})</div>
                      </div>
                      <div className="photo-item">
                        <img src={satWideUrl} alt={`${trail.nome} - Satélite regional`} />
                        <div className="photo-caption-bar">Satélite Regional — {trail.localizacao.municipio}, {trail.localizacao.estado || 'GO'}</div>
                      </div>
                    </div>

                    <div className="photos-header">
                      <h2>
                        <Camera size={20} /> Fotos Reais do Brasil &amp; Wikimedia Commons
                      </h2>
                    </div>

                    <div className="photos-grid">
                      {(trail.fotos || []).map((foto, idx) => (
                        <motion.div key={`cur-${idx}`} className="photo-item" whileHover={{ scale: 1.03 }}>
                          <img src={foto} alt={`${trail.nome} - Imagem real ${idx + 1}`} loading="lazy" />
                        </motion.div>
                      ))}
                      {wikimediaPhotos.map((pic, idx) => (
                        <motion.div key={`wm-${idx}`} className="photo-item" whileHover={{ scale: 1.03 }}>
                          <img src={pic.url} alt={pic.title} loading="lazy" />
                          <div className="photo-caption-bar">{pic.title}</div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {activeTab === 'stays' && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="stays-tab-content">
                    <div className="card">
                      <div className="stays-tab-header">
                        <div>
                          <h2>
                            <BedDouble size={22} /> Hospedagens, Pousadas e Campings Próximos
                          </h2>
                          <p>
                            Opções recomendadas para visitar <strong>{trail.nome}</strong> em{' '}
                            {trail.localizacao.municipio}, {trail.localizacao.estado || 'GO'}
                          </p>
                        </div>
                        <a
                          href={getGoogleMapsStaysSearchUrl(trail.nome, lat, lng)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-primary btn-sm"
                        >
                          <MapPin size={15} /> Mapa de Pousadas no Google
                        </a>
                      </div>

                      <div className="stays-cards-list">
                        {recommendedStays.map((stay) => {
                          const sRate = getStayRating(stay);
                          return (
                            <div key={stay.id} className="stay-detail-card">
                              <div className="stay-detail-top">
                                <span className="stay-badge-type">{STAY_TYPE_LABELS[stay.tipo] || stay.tipo}</span>
                                <span className="stay-rating-pill mono">
                                  <Star size={12} className="star-filled" /> {sRate.rating.toFixed(1)} ({sRate.count} aval.)
                                </span>
                                {stay.destaqueParceiro && (
                                  <span className="stay-partner-pill">
                                    <BadgeCheck size={13} /> {stay.destaqueParceiro}
                                  </span>
                                )}
                                <span className="stay-badge-price mono">{stay.faixaPreco}</span>
                              </div>
                              <h3>{stay.nome}</h3>
                              <p className="stay-detail-loc">
                                <MapPin size={14} /> {stay.municipio}, {stay.estado || trail.localizacao.estado || 'GO'} • {stay.distanciaAprox}
                              </p>
                              <p className="stay-guest-quote">{sRate.quote}</p>
                              <ul className="stay-detail-bullets">
                                {stay.destaques.map((item, idx) => (
                                  <li key={idx}>{item}</li>
                                ))}
                              </ul>
                              <div className="stay-detail-actions">
                                <a
                                  href={getGoogleMapsStaysSearchUrl(stay.googleMapsQuery)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn btn-primary btn-sm"
                                >
                                  <ExternalLink size={14} /> Fotos &amp; Avaliações no Maps
                                </a>
                                <a
                                  href={getBookingSearchUrl(stay.bookingQuery || trail.localizacao.municipio)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn btn-outline btn-sm stay-secondary-btn"
                                >
                                  <BedDouble size={14} /> Consultar Diárias
                                </a>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Live OpenStreetMap Nearby Stays (Real Coordinates!) */}
                    <div className="card">
                      <h2>
                        <Globe size={20} /> Pousadas &amp; Campings Reais no Raio de 20 km (OpenStreetMap Ao Vivo)
                      </h2>
                      {loadingOsmStays ? (
                        <p className="stay-osm-hint">Buscando hospedagens próximas às coordenadas GPS...</p>
                      ) : osmStays.length === 0 ? (
                        <p className="stay-osm-hint">
                          Esta trilha fica em área preservada rural — use o botão acima para consultar todas as pousadas em{' '}
                          {trail.localizacao.municipio} no Google Maps.
                        </p>
                      ) : (
                        <div className="osm-stays-grid">
                          {osmStays.map((s) => (
                            <div key={s.id} className="osm-stay-row">
                              <div>
                                <span className="stay-badge-type">{s.tipoLabel}</span>
                                <strong>{s.nome}</strong>
                                <small className="mono">Aprox. {s.distKm} km da cachoeira/trilha</small>
                              </div>
                              <div className="osm-stay-links">
                                <a
                                  href={getGoogleMapsDirUrl(s.lat, s.lng)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn btn-outline btn-sm stay-secondary-btn"
                                >
                                  <Navigation size={13} /> Rota
                                </a>
                                {s.website && (
                                  <a
                                    href={s.website.startsWith('http') ? s.website : `https://${s.website}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn btn-primary btn-sm"
                                  >
                                    Site
                                  </a>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Partner Lead-Gen Banner for Local Pousadas & Campings */}
                    <div className="partner-cta-banner">
                      <div>
                        <span className="partner-cta-eyebrow">
                          <Megaphone size={13} /> Para Pousadas, Chalés, Hotéis &amp; Campings
                        </span>
                        <h3>Tem uma hospedagem perto de {trail.nome}?</h3>
                        <p>
                          Apareça no topo desta página e no mapa 3D com selo verificado e link direto para o seu WhatsApp de reservas — sem intermediários.
                        </p>
                      </div>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => setPartnerModalOpen(true)}
                      >
                        <Megaphone size={16} /> Anunciar minha Hospedagem
                      </button>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'reviews' && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="reviews-content">
                    <div className="reviews-header">
                      <h2>Avaliações da Comunidade ({ratingSummary.totalCount})</h2>
                      <button type="button" className="btn btn-primary" onClick={() => setShowReviewForm(!showReviewForm)}>
                        {showReviewForm ? 'Fechar' : 'Escrever Avaliação'}
                      </button>
                    </div>

                    {showReviewForm && (
                      <form onSubmit={handleCreateReview} className="card review-compose-card">
                        <div className="review-compose-top">
                          <div className="form-group">
                            <label className="form-label">Sua Nota</label>
                            <div className="star-picker-row" role="radiogroup" aria-label="Escolha de 1 a 5 estrelas">
                              {[1, 2, 3, 4, 5].map((n) => (
                                <button
                                  key={n}
                                  type="button"
                                  className={`star-pick-btn ${n <= reviewForm.avaliacao ? 'active' : ''}`}
                                  onClick={() => setReviewForm({ ...reviewForm, avaliacao: n })}
                                  aria-label={`${n} estrelas`}
                                >
                                  <Star size={22} className={n <= reviewForm.avaliacao ? 'star-filled' : 'star-empty'} />
                                </button>
                              ))}
                              <span className="star-pick-label mono">{reviewForm.avaliacao}.0 / 5</span>
                            </div>
                          </div>
                          <div className="form-group">
                            <label className="form-label">Quando visitou?</label>
                            <select
                              className="form-select"
                              value={reviewForm.quando}
                              onChange={(e) => setReviewForm({ ...reviewForm, quando: e.target.value })}
                            >
                              <option value="Hoje">Hoje</option>
                              <option value="Esta semana">Esta semana</option>
                              <option value="Este mês">Este mês</option>
                              <option value="Temporada seca">Temporada seca</option>
                              <option value="Temporada chuvas">Temporada de chuvas</option>
                            </select>
                          </div>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Seu relato</label>
                          <textarea
                            rows="3"
                            className="form-textarea"
                            placeholder={`Conte como estava ${trail.nome}: água, sinalização, acesso e visual...`}
                            value={reviewForm.comentario}
                            onChange={(e) => setReviewForm({ ...reviewForm, comentario: e.target.value })}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Dica rápida para outros trilheiros (opcional)</label>
                          <input
                            type="text"
                            className="form-input"
                            placeholder="Ex.: Melhor ir antes das 8h e levar 2,5L de água"
                            value={reviewForm.dicas}
                            onChange={(e) => setReviewForm({ ...reviewForm, dicas: e.target.value })}
                          />
                        </div>
                        <button type="submit" className="btn btn-primary btn-sm">
                          Publicar Avaliação Agora
                        </button>
                      </form>
                    )}

                    <div className="reviews-summary card">
                      <div className="rating-overview">
                        <div className="rating-big">
                          <span className="rating-number mono">{ratingSummary.average.toFixed(1)}</span>
                          <div className="rating-stars">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                size={18}
                                className={i < Math.round(ratingSummary.average) ? 'star-filled' : 'star-empty'}
                              />
                            ))}
                          </div>
                          <span className="rating-count">{ratingSummary.totalCount} avaliações verificadas</span>
                        </div>

                        <div className="rating-histogram">
                          {ratingSummary.bars.map((bar) => (
                            <button
                              key={bar.stars}
                              type="button"
                              className={`rating-bar-row ${reviewStarFilter === bar.stars ? 'active' : ''}`}
                              onClick={() => setReviewStarFilter(reviewStarFilter === bar.stars ? 0 : bar.stars)}
                              title={`Filtrar avaliações ${bar.stars} estrelas`}
                            >
                              <span className="mono">{bar.stars} ★</span>
                              <div className="rating-bar-track">
                                <div className="rating-bar-fill" style={{ width: `${bar.pct}%` }} />
                              </div>
                              <span className="rating-bar-pct mono">{bar.pct}%</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="reviews-filter-bar">
                      <div className="reviews-filter-pills">
                        <button
                          type="button"
                          className={`rev-filter-pill ${reviewStarFilter === 0 ? 'active' : ''}`}
                          onClick={() => setReviewStarFilter(0)}
                        >
                          Todas ({reviews.length})
                        </button>
                        <button
                          type="button"
                          className={`rev-filter-pill ${reviewStarFilter === 5 ? 'active' : ''}`}
                          onClick={() => setReviewStarFilter(5)}
                        >
                          5 ★
                        </button>
                        <button
                          type="button"
                          className={`rev-filter-pill ${reviewStarFilter === 4 ? 'active' : ''}`}
                          onClick={() => setReviewStarFilter(4)}
                        >
                          4 ★
                        </button>
                      </div>
                      <select
                        className="form-select rev-sort-select"
                        value={reviewSort}
                        onChange={(e) => setReviewSort(e.target.value)}
                        aria-label="Ordenar avaliações"
                      >
                        <option value="recent">Mais recentes</option>
                        <option value="likes">Mais úteis</option>
                        <option value="rating">Maior nota</option>
                      </select>
                    </div>

                    <div className="reviews-list">
                      {displayedReviews.length === 0 ? (
                        <div className="card">
                          <p>Nenhuma avaliação com esse filtro. Clique em &ldquo;Todas&rdquo; ou escreva a primeira!</p>
                        </div>
                      ) : (
                        displayedReviews.map((review) => (
                          <div key={review._id} className="review-item card">
                            <div className="review-header">
                              <div className="review-user">
                                <img src={review.usuario_id.foto_perfil} alt={review.usuario_id.nome} />
                                <div>
                                  <strong>{review.usuario_id.nome}</strong>
                                  <div className="review-user-meta">
                                    <span className="user-level">{review.usuario_id.nivel_experiencia}</span>
                                    {review.quando && <span className="review-when">• Visitou: {review.quando}</span>}
                                    {review.verified && (
                                      <span className="review-verified-pill">
                                        <BadgeCheck size={12} /> Verificado
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                              <div className="review-rating">
                                {[...Array(5)].map((_, i) => (
                                  <Star key={i} size={15} className={i < review.avaliacao ? 'star-filled' : 'star-empty'} />
                                ))}
                              </div>
                            </div>
                            <p className="review-text">{review.comentario}</p>
                            {review.dicas && (
                              <div className="review-tips">
                                <strong>
                                  <Sparkles size={14} /> Dica:
                                </strong>{' '}
                                {review.dicas}
                              </div>
                            )}
                            <div className="review-footer">
                              <span className="review-date">
                                {new Date(review.createdAt).toLocaleDateString('pt-BR')}
                              </span>
                              <button
                                type="button"
                                className={`review-like-btn ${review._localLiked ? 'liked' : ''}`}
                                onClick={() => handleToggleReviewLike(review._id)}
                              >
                                <Heart size={14} /> Útil ({review.likes || 0})
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </div>
            </div>

            {/* Right Column - Sidebar */}
            <div className="trail-sidebar">
              <div className="card sidebar-card">
                <h3>Download &amp; Google Earth</h3>
                <div className="download-options">
                  <button type="button" className="download-btn" onClick={handleDownloadGPX}>
                    <Download size={16} /> Baixar GPX
                  </button>
                  <button type="button" className="download-btn" onClick={() => window.print()}>
                    <Printer size={16} /> PDF (Imprimir)
                  </button>
                  <a
                    href={getGoogleEarthUrl(lat, lng)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="download-btn"
                  >
                    <Globe size={16} /> Earth 3D
                  </a>
                  <a
                    href={getGoogleStreetViewUrl(lat, lng)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="download-btn"
                  >
                    <ExternalLink size={16} /> Street View
                  </a>
                </div>
              </div>

              <div className="card sidebar-card weather-widget">
                <h3>
                  <CloudSun size={18} /> Clima ao Vivo em {trail.localizacao.municipio}
                </h3>
                <div className="weather-info">
                  <div className="weather-temp mono">
                    {weather ? `${weather.tempC}°C` : '--°C'}
                  </div>
                  <div className="weather-desc">
                    {weather ? weather.conditionPt : 'Consultando estação meteorológica'}
                  </div>
                  {weather && (
                    <>
                      <div className="weather-details">
                        <span>
                          <Droplets size={14} /> Umidade: {weather.humidity}%
                        </span>
                        <span>
                          <Wind size={14} /> Vento: {weather.windKmh} km/h
                        </span>
                      </div>
                      <small className="weather-provider-note">
                        {weather.provider} • {weather.updatedAt}
                      </small>
                      <p className="weather-alert-inline">{weather.alert}</p>
                    </>
                  )}
                </div>
              </div>

              <div className="card sidebar-card">
                <h3>Informações Rápidas</h3>
                <div className="quick-info">
                  <div className="info-row">
                    <span>Coordenadas</span>
                    <strong className="mono">
                      {lat.toFixed(4)}, {lng.toFixed(4)}
                    </strong>
                  </div>
                  <div className="info-row">
                    <span>Tipo</span>
                    <strong>{trail.tipo}</strong>
                  </div>
                  <div className="info-row">
                    <span>Dificuldade</span>
                    <strong style={{ color: getDifficultyColor(trail.dificuldade) }}>{formatDifficulty(trail.dificuldade)}</strong>
                  </div>
                  <div className="info-row">
                    <span>Sinalização</span>
                    <strong>{trail.infraestrutura?.sinalizacao || 'natural'}</strong>
                  </div>
                  <div className="info-row">
                    <span>Altitude máx.</span>
                    <strong className="mono">{elevationStats.maxElevation} m</strong>
                  </div>
                </div>
              </div>

              <div className="card sidebar-card sidebar-stays-card">
                <h3>
                  <BedDouble size={18} /> Onde Ficar Perto
                </h3>
                {recommendedStays[0] && (
                  <div className="sidebar-stay-preview">
                    <strong>{recommendedStays[0].nome}</strong>
                    <span>
                      {STAY_TYPE_LABELS[recommendedStays[0].tipo]} • {recommendedStays[0].faixaPreco} •{' '}
                      {recommendedStays[0].distanciaAprox}
                    </span>
                    <div className="sidebar-stay-btns">
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => setActiveTab('stays')}
                      >
                        Ver Hospedagens
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm stay-secondary-btn"
                        onClick={() => setPartnerModalOpen(true)}
                      >
                        Anunciar Aqui
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="card sidebar-card">
                <h3>Outras Trilhas no Brasil</h3>
                <div className="similar-trails">
                  {similarTrails.map((sim) => (
                    <Link key={sim._id} to={`/trilhas/${sim._id}`} className="similar-trail-item">
                      <img src={sim.fotos?.[0] || sim.foto_satelite} alt={sim.nome} loading="lazy" />
                      <div>
                        <strong>{sim.nome}</strong>
                        <span>
                          {sim.localizacao.municipio}/{sim.localizacao.estado || 'GO'} • {sim.extensao_km} km • ★ {(sim.estatisticas?.media_avaliacoes || 4.8).toFixed(1)}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="card sidebar-card">
                <h3>Compartilhar</h3>
                <div className="share-buttons">
                  <a
                    href={`https://wa.me/?text=${shareText}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="share-btn whatsapp"
                    style={{ textAlign: 'center', textDecoration: 'none' }}
                  >
                    WhatsApp
                  </a>
                  <button type="button" className="share-btn link" onClick={handleShare}>
                    {copiedLink ? 'Copiado!' : 'Copiar Link'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <PartnerStayModal
        isOpen={partnerModalOpen}
        onClose={() => setPartnerModalOpen(false)}
        defaultTrailName={trail.nome}
        defaultCity={trail.localizacao.municipio}
      />
    </div>
  );
};

export default TrailDetailsAdvanced;
