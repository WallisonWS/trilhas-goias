import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  FaFilter,
  FaSearch,
  FaSatellite,
  FaCamera,
  FaCompass,
  FaGlobeAmericas,
  FaSync
} from 'react-icons/fa';
import { trailAPI } from '../services/api';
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
  { id: '', label: 'Todas' },
  { id: 'cachoeira', label: '💧 Cachoeiras' },
  { id: 'trilha', label: '🥾 Trilhas' },
  { id: 'parque', label: '🏞️ Parques' },
  { id: 'caverna', label: '🕳️ Cavernas' },
  { id: 'mirante', label: '🔭 Mirantes' }
];

const TrailCatalog = () => {
  const [searchParams] = useSearchParams();
  const [trails, setTrails] = useState([]);
  const [liveTrails, setLiveTrails] = useState([]);
  const [curatedMunicipalities, setCuratedMunicipalities] = useState([]);
  const [ibgeMunicipalities, setIbgeMunicipalities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchingLive, setSearchingLive] = useState(false);
  const [liveStatus, setLiveStatus] = useState('');
  const [imageMode, setImageMode] = useState('photo'); // 'photo' | 'satellite'
  const [sortByProximity, setSortByProximity] = useState(false);
  const [userPos, setUserPos] = useState(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [filters, setFilters] = useState({
    search: '',
    tipo: '',
    dificuldade: '',
    categoria: '',
    municipio: searchParams.get('municipio') || ''
  });

  useEffect(() => {
    trailAPI
      .getAll()
      .then((res) => {
        const all = res.data?.data || [];
        const uniq = Array.from(new Set(all.map((t) => t.localizacao?.municipio).filter(Boolean))).sort((a, b) =>
          a.localeCompare(b, 'pt-BR')
        );
        setCuratedMunicipalities(uniq);
      })
      .catch(() => {});

    fetchGoiasMunicipalities().then((names) => setIbgeMunicipalities(names));
    detectUserLocationLive()
      .then((loc) => setUserPos(loc))
      .catch(() => {});
  }, []);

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
        setLiveStatus(`Buscando em tempo real via OpenStreetMap (${munText || queryText || 'Todo Goiás'})...`);
      }
      const found = await searchLiveGoiasPlaces(queryText, munText);
      setLiveTrails(found);
      if (found.length > 0) {
        setLiveStatus(`${found.length} trilhas/cachoeiras carregadas ao vivo em ${munText || 'Goiás'}`);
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
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  const handleSortByGPS = async () => {
    const loc = await detectUserLocationLive();
    setUserPos(loc);
    setSortByProximity((prev) => !prev);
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

    if (sortByProximity && userPos) {
      list = [...list].sort((a, b) => {
        const ca = a.localizacao?.coordenadas?.coordinates;
        const cb = b.localizacao?.coordenadas?.coordinates;
        const da = ca ? haversineDistanceKm(userPos.lat, userPos.lng, ca[1], ca[0]) : 9999;
        const db = cb ? haversineDistanceKm(userPos.lat, userPos.lng, cb[1], cb[0]) : 9999;
        return da - db;
      });
    }
    return list;
  })();

  const displayedTrails = combinedTrails.slice(0, visibleCount);
  const remainingCount = Math.max(0, combinedTrails.length - displayedTrails.length);

  return (
    <div className="trail-catalog page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Catálogo de Trilhas de Goiás</h1>
          <p className="page-subtitle">
            56 trilhas curadas + busca ao vivo OpenStreetMap em todos os {ibgeMunicipalities.length || 246} municípios do IBGE
          </p>
        </div>

        {/* Filters */}
        <div className="filters-section card">
          <div className="filters-top-bar">
            <div className="filters-header" style={{ marginBottom: 0 }}>
              <FaFilter /> Filtros & Busca Ao Vivo
            </div>

            <div className="catalog-mode-toggles">
              <button
                type="button"
                className={`mode-pill ${imageMode === 'photo' ? 'active' : ''}`}
                onClick={() => setImageMode('photo')}
              >
                <FaCamera /> Fotos Reais de Goiás
              </button>
              <button
                type="button"
                className={`mode-pill ${imageMode === 'satellite' ? 'active' : ''}`}
                onClick={() => setImageMode('satellite')}
              >
                <FaSatellite /> Vista Satélite (Maps/Earth)
              </button>
              <button
                type="button"
                className={`mode-pill ${sortByProximity ? 'active' : ''}`}
                onClick={handleSortByGPS}
              >
                <FaCompass /> Mais Próximas (GPS)
              </button>
              <Link to="/explorar" className="mode-pill earth-jump-pill">
                <FaGlobeAmericas /> Abrir em 3D (Google Earth)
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
                {chip.label}
              </button>
            ))}
          </div>

          <div className="filters-grid">
            <div className="form-group">
              <label className="form-label">
                <FaSearch /> Buscar
              </label>
              <input
                type="text"
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
                className="form-input"
                placeholder="Nome, cachoeira ou cidade..."
              />
            </div>

            <div className="form-group">
              <label className="form-label">Tipo</label>
              <select name="tipo" value={filters.tipo} onChange={handleFilterChange} className="form-select">
                <option value="">Todos</option>
                <option value="pedestre">Pedestre</option>
                <option value="ciclismo">Ciclismo</option>
                <option value="mista">Mista</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Dificuldade</label>
              <select
                name="dificuldade"
                value={filters.dificuldade}
                onChange={handleFilterChange}
                className="form-select"
              >
                <option value="">Todas</option>
                <option value="facil">Fácil</option>
                <option value="moderada">Moderada</option>
                <option value="dificil">Difícil</option>
                <option value="muito_dificil">Muito Difícil</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Município ({ibgeMunicipalities.length || 246} IBGE)</label>
              <select
                name="municipio"
                value={filters.municipio}
                onChange={handleFilterChange}
                className="form-select"
              >
                <option value="">Todos os municípios</option>
                {curatedMunicipalities.length > 0 && (
                  <optgroup label="Municípios com Trilhas Curadas">
                    {curatedMunicipalities.map((m) => (
                      <option key={`cur-${m}`} value={m}>
                        ★ {m}
                      </option>
                    ))}
                  </optgroup>
                )}
                {ibgeMunicipalities.length > 0 && (
                  <optgroup label={`Todos os ${ibgeMunicipalities.length} Municípios de Goiás (IBGE)`}>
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
              <FaSync className={searchingLive ? 'spin-icon' : ''} />{' '}
              {searchingLive
                ? 'Buscando no OpenStreetMap...'
                : `Buscar Trilhas em Tempo Real em ${filters.municipio || filters.search || 'Todo Goiás'}`}
            </button>
            {liveStatus && <span className="live-status-text">{liveStatus}</span>}
          </div>
        </div>

        {/* Trails Grid */}
        {loading ? (
          <div className="loading-container">
            <div className="spinner"></div>
            <p className="loading-text">Carregando trilhas de Goiás...</p>
          </div>
        ) : combinedTrails.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🏔️</div>
            <h3 className="empty-state-title">Nenhuma trilha curada neste filtro</h3>
            <p className="empty-state-text">
              Clique em Buscar em Tempo Real acima para consultar cachoeiras, parques e trilhas do OpenStreetMap neste município.
            </p>
          </div>
        ) : (
          <>
            <div className="results-count">
              Exibindo <strong>{displayedTrails.length}</strong> de <strong>{combinedTrails.length}</strong> trilhas • Modo{' '}
              <strong>{imageMode === 'satellite' ? 'Vista Satélite Real' : 'Fotos Reais de Goiás'}</strong>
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
                            {trail.dificuldade}
                          </span>
                          {isLive && <span className="badge badge-info">OSM Tempo Real</span>}
                          {distKm && <span className="badge badge-dark">{distKm} km de você</span>}
                        </div>
                      </div>
                      <div className="trail-content">
                        <h3 className="trail-name">{trail.nome}</h3>
                        <p className="trail-location">
                          📍 {trail.localizacao.municipio}, {trail.localizacao.estado}
                        </p>
                        <p className="trail-description">{trail.descricao.substring(0, 108)}...</p>
                        <div className="trail-stats">
                          <span>🥾 {trail.extensao_km}km</span>
                          <span>⏱️ {trail.tempo_estimado_horas}h</span>
                          <span>⭐ {(trail.estatisticas?.media_avaliacoes || 4.7).toFixed(1)}</span>
                        </div>
                      </div>
                    </Link>

                    {lat != null && lng != null && (
                      <div className="trail-card-footer-actions">
                        <Link to={`/trilhas/${trail._id}/mapa`} className="card-mini-btn">
                          Mapa Satélite
                        </Link>
                        <a
                          href={getGoogleEarthUrl(lat, lng)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="card-mini-btn earth"
                        >
                          <FaGlobeAmericas /> Google Earth 3D
                        </a>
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
                  Carregar mais trilhas (restantes: {remainingCount})
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default TrailCatalog;
