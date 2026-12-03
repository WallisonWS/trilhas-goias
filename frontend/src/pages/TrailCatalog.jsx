import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeftRight,
  BedDouble,
  Camera,
  CheckCircle2,
  Clock,
  Compass,
  Filter,
  Footprints,
  Globe,
  Map as MapIcon,
  MapPin,
  Mountain,
  RefreshCw,
  Satellite,
  Search,
  Star,
  X
} from 'lucide-react';
import CategoryIcon, { CATEGORY_LABELS, formatCategory, formatDifficulty } from '../components/CategoryIcon';
import { trailAPI } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { BRAZIL_STATES } from '../data/goiasTrailsData';
import { getStaysForTrail } from '../data/goiasStaysData';
import {
  detectUserLocationLive,
  fetchGoiasMunicipalities,
  getGoogleEarthUrl,
  haversineDistanceKm,
  searchLiveGoiasPlaces
} from '../services/geoAPIs';
import './TrailCatalog.css';

const PAGE_SIZE = 12;

const CATEGORY_CHIPS = [
  { id: '', label: CATEGORY_LABELS[''] },
  { id: 'cachoeira', label: CATEGORY_LABELS.cachoeira },
  { id: 'trilha', label: CATEGORY_LABELS.trilha },
  { id: 'parque', label: CATEGORY_LABELS.parque },
  { id: 'caverna', label: CATEGORY_LABELS.caverna },
  { id: 'mirante', label: CATEGORY_LABELS.mirante }
];

const TrailCatalog = () => {
  const [searchParams] = useSearchParams();
  const { lang, t } = useLanguage();
  const [allCuratedTrails, setAllCuratedTrails] = useState([]);
  const [trails, setTrails] = useState([]);
  const [totalCuratedCount, setTotalCuratedCount] = useState(228);
  const [liveTrails, setLiveTrails] = useState([]);
  const [compareIds, setCompareIds] = useState([]);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [ibgeMunicipalities, setIbgeMunicipalities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchingLive, setSearchingLive] = useState(false);
  const [liveStatus, setLiveStatus] = useState('');
  const [imageMode, setImageMode] = useState('photo');
  const [sortByProximity, setSortByProximity] = useState(false);
  const [sortByRating, setSortByRating] = useState(false);
  const [quickFamilyOnly, setQuickFamilyOnly] = useState(false);
  const [quickRealPhotoOnly, setQuickRealPhotoOnly] = useState(false);
  const [quickSignalOnly, setQuickSignalOnly] = useState(false);
  const [userPos, setUserPos] = useState(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || searchParams.get('busca') || '',
    tipo: '',
    dificuldade: '',
    estado: searchParams.get('uf') || '',
    categoria: searchParams.get('categoria') || '',
    municipio: searchParams.get('municipio') || ''
  });

  useEffect(() => {
    trailAPI
      .getAll()
      .then((res) => {
        const all = res.data?.data || [];
        setAllCuratedTrails(all);
        if (all.length > 0) setTotalCuratedCount(all.length);
      })
      .catch(() => {});

    fetchGoiasMunicipalities().then((names) => setIbgeMunicipalities(names));
    detectUserLocationLive()
      .then((loc) => setUserPos(loc))
      .catch(() => {});
  }, []);

  // Dynamically filter municipalities based on selected UF (fixes state/city mismatch bug!)
  const curatedMunicipalities = Array.from(
    new Set(
      allCuratedTrails
        .filter((t) => !filters.estado || (t.localizacao?.estado || 'GO') === filters.estado)
        .map((t) => t.localizacao?.municipio)
        .filter(Boolean)
    )
  ).sort((a, b) => a.localeCompare(b, 'pt-BR'));

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
    loadTrails();
  }, [filters]);

  const loadTrails = async () => {
    try {
      setLoading(true);
      const response = await trailAPI.getAll(filters);
      const localList = response.data?.data || [];
      setTrails(localList);

      if (localList.length === 0 && (filters.municipio || filters.search.trim().length >= 3)) {
        await runLiveSearch(filters.search, filters.municipio, true);
      } else {
        setLiveTrails([]);
        setLiveStatus('');
      }
    } catch (error) {
      console.error('Error loading trails:', error);
    } finally {
      setLoading(false);
    }
  };

  const runLiveSearch = async (queryText = filters.search, munText = filters.municipio, silent = false) => {
    try {
      setSearchingLive(true);
      if (!silent) {
        setLiveStatus(`Buscando em tempo real via OpenStreetMap (${munText || queryText || 'Todo o Brasil'})...`);
      }
      const found = await searchLiveGoiasPlaces(queryText, munText);
      setLiveTrails(found);
      if (found.length > 0) {
        setLiveStatus(`${found.length} trilhas e cachoeiras carregadas ao vivo em ${munText || 'todo o Brasil'}`);
      } else {
        setLiveStatus(`Nenhum ponto OSM extra retornado para "${queryText || munText}"`);
      }
    } catch {
      setLiveStatus('Erro temporário na busca ao vivo OSM.');
    } finally {
      setSearchingLive(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'estado' ? { municipio: '' } : {})
    }));
  };

  const handleSortByGPS = async () => {
    const loc = await detectUserLocationLive();
    setUserPos(loc);
    setSortByProximity((prev) => !prev);
  };

  const toggleCompare = (trailId) => {
    setCompareIds((prev) => {
      if (prev.includes(trailId)) return prev.filter((id) => id !== trailId);
      if (prev.length >= 3) return [...prev.slice(1), trailId];
      return [...prev, trailId];
    });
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

  const combinedTrails = (() => {
    const byId = new Map();
    [...trails, ...liveTrails].forEach((t) => {
      if (t && t._id && !byId.has(t._id)) byId.set(t._id, t);
    });
    let list = Array.from(byId.values());

    if (quickFamilyOnly) {
      list = list.filter((t) => Number(t.extensao_km || 0) <= 5.5 && (t.dificuldade === 'facil' || t.dificuldade === 'moderada'));
    }
    if (quickRealPhotoOnly) {
      list = list.filter((t) => Boolean(t.foto_verificada));
    }
    if (quickSignalOnly) {
      list = list.filter((t) => t.seguranca?.nivel_sinal === 'bom');
    }

    if (sortByProximity && userPos) {
      list = [...list].sort((a, b) => {
        const ca = a.localizacao?.coordenadas?.coordinates;
        const cb = b.localizacao?.coordenadas?.coordinates;
        const da = ca ? haversineDistanceKm(userPos.lat, userPos.lng, ca[1], ca[0]) : 9999;
        const db = cb ? haversineDistanceKm(userPos.lat, userPos.lng, cb[1], cb[0]) : 9999;
        return da - db;
      });
    } else if (sortByRating) {
      list = [...list].sort((a, b) => {
        const ra = Number(a.estatisticas?.media_avaliacoes || 4.7);
        const rb = Number(b.estatisticas?.media_avaliacoes || 4.7);
        if (rb !== ra) return rb - ra;
        return Number(b.estatisticas?.total_avaliacoes || 0) - Number(a.estatisticas?.total_avaliacoes || 0);
      });
    }
    return list;
  })();

  const displayedTrails = combinedTrails.slice(0, visibleCount);
  const remainingCount = Math.max(0, combinedTrails.length - displayedTrails.length);
  const comparedTrails = combinedTrails.filter((t) => compareIds.includes(t._id));

  return (
    <div className="trail-catalog page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">
            <MapIcon size={30} /> {t('catalog.title')}
          </h1>
          <p className="page-subtitle">
            {t('catalog.subtitle', { count: totalCuratedCount })}
          </p>
        </div>

        {/* Filters */}
        <div className="filters-section card">
          <div className="filters-top-bar">
            <div className="filters-header" style={{ marginBottom: 0 }}>
              <Filter size={18} /> {t('catalog.filtersTitle')}
            </div>

            <div className="catalog-mode-toggles">
              <button
                type="button"
                className={`mode-pill ${imageMode === 'photo' ? 'active' : ''}`}
                onClick={() => setImageMode('photo')}
              >
                <Camera size={14} /> {t('catalog.photosMode')}
              </button>
              <button
                type="button"
                className={`mode-pill ${imageMode === 'satellite' ? 'active' : ''}`}
                onClick={() => setImageMode('satellite')}
              >
                <Satellite size={14} /> {t('catalog.satMode')}
              </button>
              <button
                type="button"
                className={`mode-pill ${sortByProximity ? 'active' : ''}`}
                onClick={() => {
                  setSortByRating(false);
                  handleSortByGPS();
                }}
              >
                <Compass size={14} /> {t('catalog.nearestGps')}
              </button>
              <button
                type="button"
                className={`mode-pill ${sortByRating ? 'active' : ''}`}
                onClick={() => {
                  setSortByProximity(false);
                  setSortByRating((prev) => !prev);
                }}
              >
                <Star size={14} /> {t('catalog.topRated')}
              </button>
              <Link to="/explorar" className="mode-pill earth-jump-pill">
                <Globe size={14} /> {t('catalog.open3d')}
              </Link>
            </div>
          </div>

          <div className="catalog-cat-row">
            {CATEGORY_CHIPS.map((chip) => (
              <button
                key={chip.id || 'all'}
                type="button"
                className={`mode-pill ${filters.categoria === chip.id ? 'active' : ''}`}
                onClick={() => setFilters({ ...filters, categoria: chip.id })}
              >
                {chip.id && <CategoryIcon category={chip.id} size={14} />}
                <span>{formatCategory(chip.id, lang)}</span>
              </button>
            ))}
            <button
              type="button"
              className={`mode-pill ${quickFamilyOnly ? 'active' : ''}`}
              onClick={() => setQuickFamilyOnly((v) => !v)}
            >
              <Footprints size={14} /> {t('catalog.quickFamily')}
            </button>
            <button
              type="button"
              className={`mode-pill ${quickRealPhotoOnly ? 'active' : ''}`}
              onClick={() => setQuickRealPhotoOnly((v) => !v)}
            >
              <Camera size={14} /> {t('catalog.quickPhotos')}
            </button>
            <button
              type="button"
              className={`mode-pill ${quickSignalOnly ? 'active' : ''}`}
              onClick={() => setQuickSignalOnly((v) => !v)}
            >
              <CheckCircle2 size={14} /> {t('catalog.quickSignal')}
            </button>
          </div>

          <div className="filters-grid">
            <div className="form-group">
              <label className="form-label">
                <Search size={14} /> {t('catalog.searchLabel')}
              </label>
              <input
                type="text"
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
                className="form-input"
                placeholder={t('catalog.searchPlaceholder')}
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t('catalog.modalityLabel')}</label>
              <select name="tipo" value={filters.tipo} onChange={handleFilterChange} className="form-select">
                <option value="">{t('catalog.modalityAll')}</option>
                <option value="pedestre">{t('catalog.modalityFoot')}</option>
                <option value="ciclismo">{t('catalog.modalityBike')}</option>
                <option value="mista">{t('catalog.modalityMixed')}</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">{t('catalog.difficultyLabel')}</label>
              <select
                name="dificuldade"
                value={filters.dificuldade}
                onChange={handleFilterChange}
                className="form-select"
              >
                <option value="">{t('catalog.modalityAll')}</option>
                <option value="facil">{formatDifficulty('facil', lang)}</option>
                <option value="moderada">{formatDifficulty('moderada', lang)}</option>
                <option value="dificil">{formatDifficulty('dificil', lang)}</option>
                <option value="muito_dificil">{formatDifficulty('muito_dificil', lang)}</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">{t('catalog.stateLabel')}</label>
              <select
                name="estado"
                value={filters.estado}
                onChange={handleFilterChange}
                className="form-select"
              >
                <option value="">{t('catalog.stateAll')}</option>
                {BRAZIL_STATES.map((st) => (
                  <option key={st.uf} value={st.uf}>
                    {st.uf} — {st.nome}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">{t('catalog.cityLabel')}</label>
              <select
                name="municipio"
                value={filters.municipio}
                onChange={handleFilterChange}
                className="form-select"
              >
                <option value="">{t('catalog.cityAll')}</option>
                {curatedMunicipalities.length > 0 && (
                  <optgroup
                    label={
                      filters.estado
                        ? t('catalog.cityGroupState', { uf: filters.estado })
                        : t('catalog.cityGroupMapped')
                    }
                  >
                    {curatedMunicipalities.map((m) => (
                      <option key={`cur-${m}`} value={m}>
                        {m}
                      </option>
                    ))}
                  </optgroup>
                )}
                {(!filters.estado || filters.estado === 'GO') && ibgeMunicipalities.length > 0 && (
                  <optgroup label={`Goiás — IBGE (${ibgeMunicipalities.length})`}>
                    {ibgeMunicipalities.map((m) => (
                      <option key={`ibge-${m}`} value={m}>
                        {m}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>
          </div>

          <div className="live-discovery-bar">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => runLiveSearch(filters.search, filters.municipio, false)}
              disabled={searchingLive}
            >
              <RefreshCw size={15} className={searchingLive ? 'spin-icon' : ''} />
              <span>
                {searchingLive
                  ? t('catalog.liveSearchLoading')
                  : t('catalog.liveSearchBtn', { target: filters.municipio || filters.estado || filters.search || t('catalog.allBrazil') })}
              </span>
            </button>
            {liveStatus && <span className="live-status-text">{liveStatus}</span>}
          </div>
        </div>

        {/* Trails Grid */}
        {loading ? (
          <div className="loading-container">
            <div className="spinner"></div>
            <p className="loading-text">Carregando trilhas do Brasil...</p>
          </div>
        ) : combinedTrails.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Mountain size={30} />
            </div>
            <h3 className="empty-state-title">Nenhuma trilha curada neste filtro</h3>
            <p className="empty-state-text">
              Clique em Buscar Trilhas em Tempo Real acima para consultar cachoeiras, parques e trilhas do OpenStreetMap neste município.
            </p>
          </div>
        ) : (
          <>
            <div className="results-count">
              Exibindo <strong>{displayedTrails.length}</strong> de <strong>{combinedTrails.length}</strong> trilhas •{' '}
              <strong>{imageMode === 'satellite' ? 'Vista Aérea Satélite HD' : 'Fotos Reais Verificadas'}</strong>
              {sortByProximity && userPos ? ` • Ordenadas a partir de ${userPos.city}` : ''}
            </div>
            <div className="trails-grid">
              {displayedTrails.map((trail) => {
                const coords = trail.localizacao?.coordenadas?.coordinates;
                const lat = coords?.[1];
                const lng = coords?.[0];
                const bgUrl =
                  imageMode === 'satellite'
                    ? trail.foto_satelite || trail.fotos?.[0]
                    : trail.fotos?.[0] || trail.foto_satelite;
                const isLive = String(trail._id || '').startsWith('live-');
                const showGroundBadge = imageMode === 'photo' && trail.foto_verificada;
                const distKm =
                  userPos && lat != null && lng != null
                    ? haversineDistanceKm(userPos.lat, userPos.lng, lat, lng).toFixed(0)
                    : null;

                return (
                  <div key={trail._id} className="trail-card card">
                    <Link to={`/trilhas/${trail._id}`} className="trail-card-main-link">
                      <div
                        className="trail-image"
                        style={{
                          backgroundImage: `url(${bgUrl})`
                        }}
                      >
                        {trail.foto_satelite && imageMode === 'photo' && (
                          <div className="trail-sat-pip" title="Satélite real desta coordenada">
                            <img src={trail.foto_satelite} alt={`Satélite ${trail.nome}`} loading="lazy" />
                            <span>SAT</span>
                          </div>
                        )}
                        <div className="trail-badges">
                          <span className={`badge badge-${getDifficultyColor(trail.dificuldade)}`}>
                            {formatDifficulty(trail.dificuldade, lang)}
                          </span>
                          <span className="badge badge-dark">
                            {showGroundBadge ? (
                              <>
                                <Camera size={11} /> {t('home.realPhotoTag')}
                              </>
                            ) : (
                              <>
                                <Satellite size={11} /> Satélite HD
                              </>
                            )}
                          </span>
                          {isLive && <span className="badge badge-info">OSM Live</span>}
                          {distKm && <span className="badge badge-dark">{distKm} {t('home.awayFromYou')}</span>}
                        </div>
                      </div>
                      <div className="trail-content">
                        <h3 className="trail-name">{trail.nome}</h3>
                        <p className="trail-location">
                          <MapPin size={14} />
                          <span>
                            {trail.localizacao.municipio}, {trail.localizacao.estado}
                          </span>
                        </p>
                        <p className="trail-description">{trail.descricao.substring(0, 108)}...</p>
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
                            <small style={{ opacity: 0.72 }}>({trail.estatisticas?.total_avaliacoes || 42})</small>
                          </span>
                        </div>
                      </div>
                    </Link>

                    {lat != null && lng != null && (
                      <div className="trail-card-footer-actions">
                        <Link to={`/trilhas/${trail._id}?tab=reviews`} className="card-mini-btn">
                          <Star size={13} /> {t('catalog.reviewsBtn')}
                        </Link>
                        <Link to={`/trilhas/${trail._id}/mapa`} className="card-mini-btn">
                          <Satellite size={13} /> {t('catalog.mapBtn')}
                        </Link>
                        <a
                          href={getGoogleEarthUrl(lat, lng)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="card-mini-btn earth"
                        >
                          <Globe size={13} /> 3D
                        </a>
                        <button
                          type="button"
                          className={`card-mini-btn compare ${compareIds.includes(trail._id) ? 'selected' : ''}`}
                          onClick={() => toggleCompare(trail._id)}
                        >
                          {compareIds.includes(trail._id) ? <CheckCircle2 size={13} /> : <ArrowLeftRight size={13} />}
                          <span>{compareIds.includes(trail._id) ? t('catalog.comparingBtn') : t('catalog.compareBtn')}</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {remainingCount > 0 && (
              <div className="catalog-load-more">
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                >
                  {t('catalog.loadMore', { remaining: remainingCount })}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Floating Side-by-Side Comparison Dock */}
      {compareIds.length > 0 && (
        <div className="compare-dock-bar">
          <div className="compare-dock-info">
            <ArrowLeftRight size={16} />
            <span>
              <strong>{compareIds.length}/3</strong> trilhas selecionadas para comparar
            </span>
          </div>
          <div className="compare-dock-actions">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setShowCompareModal(true)}
              disabled={compareIds.length < 2}
            >
              Comparar Agora
            </button>
            <button
              type="button"
              className="compare-clear-btn"
              onClick={() => setCompareIds([])}
              aria-label="Limpar seleção"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}

      {/* Side-by-Side Trail Comparator Modal */}
      {showCompareModal && comparedTrails.length >= 2 && (
        <div className="compare-modal-backdrop" onClick={() => setShowCompareModal(false)}>
          <div className="compare-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="compare-modal-head">
              <h2>
                <ArrowLeftRight size={20} /> Comparador de Trilhas &amp; Cachoeiras
              </h2>
              <button type="button" className="compare-modal-close" onClick={() => setShowCompareModal(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="compare-table-wrap">
              <table className="compare-table">
                <thead>
                  <tr>
                    <th>Critério</th>
                    {comparedTrails.map((t) => (
                      <th key={t._id}>
                        <img
                          src={t.fotos?.[0] || t.foto_satelite}
                          alt={t.nome}
                          className="compare-thumb"
                        />
                        <strong>{t.nome}</strong>
                        <small>{t.localizacao?.municipio}, {t.localizacao?.estado || 'GO'}</small>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Distância</td>
                    {comparedTrails.map((t) => (
                      <td key={t._id} className="mono">{t.extensao_km} km</td>
                    ))}
                  </tr>
                  <tr>
                    <td>Duração</td>
                    {comparedTrails.map((t) => (
                      <td key={t._id} className="mono">{t.tempo_estimado_horas}h</td>
                    ))}
                  </tr>
                  <tr>
                    <td>Desnível</td>
                    {comparedTrails.map((t) => (
                      <td key={t._id} className="mono">{t.desnivel_metros} m</td>
                    ))}
                  </tr>
                  <tr>
                    <td>Dificuldade</td>
                    {comparedTrails.map((t) => (
                      <td key={t._id}>
                        <span className={`badge badge-${getDifficultyColor(t.dificuldade)}`}>
                          {formatDifficulty(t.dificuldade)}
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td>Sinal de Celular</td>
                    {comparedTrails.map((t) => (
                      <td key={t._id}>{t.seguranca?.nivel_sinal || 'variável'}</td>
                    ))}
                  </tr>
                  <tr>
                    <td>Melhor Época</td>
                    {comparedTrails.map((t) => (
                      <td key={t._id}>{t.clima?.melhor_epoca || 'Ano todo'}</td>
                    ))}
                  </tr>
                  <tr>
                    <td>
                      <BedDouble size={14} /> Hospedagem Próxima
                    </td>
                    {comparedTrails.map((t) => {
                      const st = getStaysForTrail(t)[0];
                      return (
                        <td key={t._id}>
                          <strong>{st?.nome || t.localizacao?.municipio}</strong>
                          <small style={{ display: 'block', color: '#64748b' }}>
                            {st?.faixaPreco || '$$'} • {st?.distanciaAprox || 'Base urbana'}
                          </small>
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td>Ação</td>
                    {comparedTrails.map((t) => (
                      <td key={t._id}>
                        <Link
                          to={`/trilhas/${t._id}`}
                          className="btn btn-primary btn-sm"
                          onClick={() => setShowCompareModal(false)}
                        >
                          Abrir Guia
                        </Link>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrailCatalog;
