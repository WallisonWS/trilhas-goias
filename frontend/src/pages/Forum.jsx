import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  CloudRain,
  CloudSun,
  Droplets,
  ExternalLink,
  Globe,
  Heart,
  MapPin,
  MessageSquare,
  Newspaper,
  Plus,
  Radio,
  RefreshCw,
  Search,
  Send,
  ShieldAlert,
  Sun,
  Users,
  Wind
} from 'lucide-react';
import Chat from '../components/Chat';
import { useAuth } from '../context/AuthContext';
import { forumAPI, trailAPI } from '../services/api';
import {
  fetchLiveInmetAlerts,
  fetchLiveParksConditions,
  fetchLiveTrailNews,
  formatRelativePt,
  publishLiveCommunityEvent,
  subscribeLiveCommunityEvents
} from '../services/liveFeedAPI';
import './Forum.css';

const POST_TYPES = [
  { key: '', label: 'Todos' },
  { key: 'relato', label: 'Relatos' },
  { key: 'alerta', label: 'Alertas' },
  { key: 'dica', label: 'Dicas' },
  { key: 'pergunta', label: 'Dúvidas' }
];

const NEWS_SOURCES = [
  { key: '', label: 'Todas as Fontes' },
  { key: 'altamontanha', label: 'AltaMontanha' },
  { key: 'oeco', label: '((o))eco' },
  { key: 'agbrasil', label: 'Agência Brasil' }
];

const CHAT_ROOMS = [
  { id: 'geral', label: 'Brasil Geral', desc: 'Todos os 27 estados' },
  { id: 'corumba_go', label: 'Salto Corumbá & GO', desc: 'Corumbá, Piri & Veadeiros' },
  { id: 'chapadas', label: 'Chapadas do Brasil', desc: 'Veadeiros, Diamantina & Mesas' },
  { id: 'serras_sul', label: 'Serras & Sul', desc: 'MG, RJ, SP, PR, SC e RS' }
];

const VALID_TABS = ['noticias', 'parques', 'posts', 'chat'];

const Forum = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated, loginAsDemo } = useAuth();

  const initialTab = VALID_TABS.includes(searchParams.get('tab')) ? searchParams.get('tab') : 'noticias';
  const [activeTab, setActiveTab] = useState(initialTab);

  // Live Feeds State
  const [liveNews, setLiveNews] = useState([]);
  const [inmetAlerts, setInmetAlerts] = useState([]);
  const [parkBulletins, setParkBulletins] = useState([]);
  const [loadingLive, setLoadingLive] = useState(true);
  const [refreshingLive, setRefreshingLive] = useState(false);
  const [lastSyncAt, setLastSyncAt] = useState(null);
  const [newsSourceFilter, setNewsSourceFilter] = useState('');
  const [newsSearch, setNewsSearch] = useState('');

  // Community Posts State
  const [filterTipo, setFilterTipo] = useState('');
  const [posts, setPosts] = useState([]);
  const [trails, setTrails] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [showNewForm, setShowNewForm] = useState(false);
  const [newPost, setNewPost] = useState({ titulo: '', tipo: 'relato', trilha_id: '', conteudo: '' });
  const [openCommentsId, setOpenCommentsId] = useState(null);
  const [commentDraft, setCommentDraft] = useState('');

  // Live Chat Room
  const [chatRoomId, setChatRoomId] = useState('geral');

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && VALID_TABS.includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  const handleTabChange = (nextTab) => {
    setActiveTab(nextTab);
    setSearchParams({ tab: nextTab }, { replace: true });
  };

  const loadLiveFeeds = useCallback(async (force = false) => {
    if (force) setRefreshingLive(true);
    else setLoadingLive(true);

    try {
      const [news, alerts, parks] = await Promise.all([
        fetchLiveTrailNews({ force }),
        fetchLiveInmetAlerts({ force }),
        fetchLiveParksConditions({ force })
      ]);
      setLiveNews(news);
      setInmetAlerts(alerts);
      setParkBulletins(parks);
      setLastSyncAt(new Date());
    } catch (err) {
      console.error('Erro ao carregar feeds ao vivo:', err);
    } finally {
      setLoadingLive(false);
      setRefreshingLive(false);
    }
  }, []);

  const loadPosts = useCallback(async () => {
    setLoadingPosts(true);
    try {
      const res = await forumAPI.getPosts(filterTipo ? { tipo: filterTipo } : {});
      setPosts(res.data?.data || []);
    } catch (err) {
      console.error('Erro carregando posts:', err);
    } finally {
      setLoadingPosts(false);
    }
  }, [filterTipo]);

  useEffect(() => {
    loadLiveFeeds(false);
    // Auto-refresh live daily news, INMET alerts & weather every 5 minutes
    const interval = setInterval(() => loadLiveFeeds(true), 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [loadLiveFeeds]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  useEffect(() => {
    trailAPI.getAll().then((res) => setTrails(res.data?.data || [])).catch(() => {});
    const unsub = subscribeLiveCommunityEvents((ev) => {
      if (ev.type === 'forum_update') {
        loadPosts();
      }
    });
    return unsub;
  }, [loadPosts]);

  const filteredNews = useMemo(() => {
    const q = newsSearch.trim().toLowerCase();
    return liveNews.filter((item) => {
      if (newsSourceFilter && item.sourceKey !== newsSourceFilter) return false;
      if (q) {
        const hay = `${item.title} ${item.summary} ${item.source} ${(item.tags || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [liveNews, newsSourceFilter, newsSearch]);

  const handleDebateNews = (item) => {
    setNewPost({
      titulo: `Debate: ${item.title.slice(0, 110)}`,
      tipo: item.tags?.includes('Clima & Segurança') ? 'alerta' : 'relato',
      trilha_id: '',
      conteudo: `Notícia ao vivo (${item.source}): "${item.title}"\n\nResumo: ${item.summary}\nFonte: ${item.link}\n\nO que vocês acharam? Alguém passou pela região hoje?`
    });
    setShowNewForm(true);
    handleTabChange('posts');
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newPost.titulo.trim() || !newPost.conteudo.trim()) return;
    if (!isAuthenticated) loginAsDemo();
    await forumAPI.create(newPost);
    setNewPost({ titulo: '', tipo: 'relato', trilha_id: '', conteudo: '' });
    setShowNewForm(false);
    await loadPosts();
    publishLiveCommunityEvent('forum_update');
  };

  const handleLike = async (postId) => {
    if (!isAuthenticated) loginAsDemo();
    await forumAPI.toggleLike(postId);
    await loadPosts();
    publishLiveCommunityEvent('forum_update');
  };

  const handleAddComment = async (e, postId) => {
    e.preventDefault();
    if (!commentDraft.trim()) return;
    if (!isAuthenticated) loginAsDemo();
    await forumAPI.addComment(postId, commentDraft.trim());
    setCommentDraft('');
    await loadPosts();
    publishLiveCommunityEvent('forum_update');
  };

  const activeChatRoom = CHAT_ROOMS.find((r) => r.id === chatRoomId) || CHAT_ROOMS[0];

  return (
    <div className="forum-page page">
      <div className="container">
        <div className="page-header forum-live-header">
          <div>
            <div className="forum-live-badge-row">
              <span className="forum-live-pill">
                <span className="forum-live-dot"></span> AO VIVO • ATUALIZADO DIARIAMENTE
              </span>
              {lastSyncAt && (
                <span className="forum-sync-time mono">
                  Sincronizado às {lastSyncAt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
            </div>
            <h1 className="page-title">
              <Radio size={26} /> Central Ao Vivo &amp; Fórum Trilhas Brasil
            </h1>
            <p className="page-subtitle">
              Notícias diárias de trilhas, parques nacionais e meio ambiente, alertas oficiais do INMET em tempo real, boletim climático de 12 polos e comunidade ao vivo
            </p>
          </div>

          <button
            type="button"
            className={`btn btn-primary btn-sm forum-refresh-btn ${refreshingLive ? 'spinning' : ''}`}
            onClick={() => loadLiveFeeds(true)}
            disabled={refreshingLive}
          >
            <RefreshCw size={15} />
            <span>{refreshingLive ? 'Atualizando...' : 'Atualizar Agora'}</span>
          </button>
        </div>

        {/* Live Telemetry Counters */}
        <div className="forum-kpi-strip">
          <button type="button" className="forum-kpi-card" onClick={() => handleTabChange('noticias')}>
            <Newspaper size={18} />
            <div>
              <strong className="mono">{liveNews.length}</strong>
              <span>Notícias Reais Hoje</span>
            </div>
          </button>
          <button type="button" className="forum-kpi-card is-alert" onClick={() => handleTabChange('noticias')}>
            <AlertTriangle size={18} />
            <div>
              <strong className="mono">{inmetAlerts.length}</strong>
              <span>Alertas Oficiais INMET</span>
            </div>
          </button>
          <button type="button" className="forum-kpi-card" onClick={() => handleTabChange('parques')}>
            <CloudSun size={18} />
            <div>
              <strong className="mono">{parkBulletins.length || 12}</strong>
              <span>Polos Monitorados</span>
            </div>
          </button>
          <button type="button" className="forum-kpi-card" onClick={() => handleTabChange('posts')}>
            <Users size={18} />
            <div>
              <strong className="mono">{posts.length}</strong>
              <span>Relatos da Comunidade</span>
            </div>
          </button>
        </div>

        {/* Navigation Tabs with Spring Glide Indicator */}
        <div className="forum-tabs" role="tablist">
          {[
            { id: 'noticias', label: `Notícias Ao Vivo (${liveNews.length})`, Icon: Newspaper },
            { id: 'parques', label: `Boletim dos Parques (${parkBulletins.length || 12})`, Icon: CloudSun },
            { id: 'posts', label: `Comunidade (${posts.length})`, Icon: Users },
            { id: 'chat', label: 'Chat Ao Vivo', Icon: MessageSquare }
          ].map(({ id: tabId, label, Icon }) => {
            const selected = activeTab === tabId;
            return (
              <button
                key={tabId}
                type="button"
                role="tab"
                aria-selected={selected}
                className={`tab-button ${selected ? 'active' : ''}`}
                onClick={() => handleTabChange(tabId)}
              >
                <Icon size={16} />
                <span>{label}</span>
                {selected && (
                  <motion.span
                    layoutId="forumTabUnderline"
                    className="tab-spring-bar"
                    transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                  />
                )}
              </button>
            );
          })}
        </div>

        <motion.div
          key={activeTab}
          className="forum-content"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
        >
          {/* TAB 1: LIVE DAILY NEWS & OFFICIAL INMET ALERTS */}
          {activeTab === 'noticias' && (
            <div className="live-news-view">
              {/* Official INMET Weather Alerts Banner */}
              {inmetAlerts.length > 0 && (
                <section className="inmet-alerts-panel">
                  <div className="inmet-panel-head">
                    <div>
                      <h2>
                        <ShieldAlert size={19} /> Alertas Meteorológicos Oficiais do INMET (Ativos Agora)
                      </h2>
                      <p>Avisos oficiais em tempo real para segurança em trilhas, serras e cachoeiras no Brasil</p>
                    </div>
                    <Link to="/emergencia" className="btn btn-danger btn-sm">
                      <AlertTriangle size={14} /> Abrir Central SOS
                    </Link>
                  </div>

                  <div className="inmet-alerts-grid">
                    {inmetAlerts.slice(0, 6).map((alert) => (
                      <article key={alert.id} className={`inmet-alert-card sev-${alert.level}`}>
                        <div className="inmet-alert-top">
                          <span className={`inmet-sev-badge sev-${alert.level}`}>{alert.severidade}</span>
                          <span className="inmet-time mono">
                            {alert.fim ? `Até ${alert.fim.slice(5, 16)}` : 'Ativo hoje'}
                          </span>
                        </div>
                        <h3>{alert.titulo}</h3>
                        <div className="inmet-uf-chips">
                          {alert.ufs.slice(0, 8).map((uf) => (
                            <span key={uf} className="inmet-uf-chip mono">
                              {uf}
                            </span>
                          ))}
                        </div>
                        {alert.riscos[0] && <p className="inmet-risk">{alert.riscos[0]}</p>}
                      </article>
                    ))}
                  </div>
                </section>
              )}

              {/* News Filters + Search */}
              <div className="news-toolbar">
                <div className="posts-filter-pills">
                  {NEWS_SOURCES.map((src) => (
                    <button
                      type="button"
                      key={src.key || 'all'}
                      className={`filter-pill ${newsSourceFilter === src.key ? 'active' : ''}`}
                      onClick={() => setNewsSourceFilter(src.key)}
                    >
                      {src.label}
                    </button>
                  ))}
                </div>
                <div className="news-search-box">
                  <Search size={15} />
                  <input
                    type="text"
                    placeholder="Filtrar notícias (ex.: Cerrado, chuva, parque, montanha)..."
                    value={newsSearch}
                    onChange={(e) => setNewsSearch(e.target.value)}
                  />
                </div>
              </div>

              {loadingLive ? (
                <div className="loading-container">
                  <div className="spinner"></div>
                  <p className="loading-text">Buscando notícias reais do dia em AltaMontanha, ((o))eco e Agência Brasil...</p>
                </div>
              ) : filteredNews.length === 0 ? (
                <div className="card">
                  <p>Nenhuma notícia encontrada com esse filtro. Clique em &ldquo;Atualizar Agora&rdquo; para sincronizar.</p>
                </div>
              ) : (
                <div className="live-news-grid">
                  {filteredNews.map((item) => (
                    <article key={item.id} className="card live-news-card">
                      <div className="news-card-meta">
                        <span className={`news-source-pill src-${item.sourceKey}`}>{item.source}</span>
                        <span className="news-time-ago mono">{formatRelativePt(item.publishedMs)}</span>
                      </div>

                      <h3>
                        <a href={item.link} target="_blank" rel="noopener noreferrer">
                          {item.title}
                        </a>
                      </h3>

                      {item.summary && <p className="news-summary">{item.summary}</p>}

                      <div className="news-tags-row">
                        {(item.tags || []).map((tag) => (
                          <span key={tag} className="news-topic-tag">
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div className="news-card-actions">
                        <a
                          href={item.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-primary btn-sm"
                        >
                          <ExternalLink size={14} /> Ler Matéria
                        </a>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm news-debate-btn"
                          onClick={() => handleDebateNews(item)}
                        >
                          <MessageSquare size={14} /> Debater no Fórum
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: LIVE 12-PARK CONDITIONS & FLASH-FLOOD RADAR */}
          {activeTab === 'parques' && (
            <div className="live-parks-view">
              <div className="parks-banner card">
                <div>
                  <h2>
                    <CloudSun size={20} /> Boletim Meteorológico &amp; Risco de Cabeça d&apos;Água (Ao Vivo)
                  </h2>
                  <p>
                    Dados horários reais via Open-Meteo para os 12 principais polos de trilhas e cachoeiras do Brasil — atualizado automaticamente a cada acesso.
                  </p>
                </div>
                <Link to="/explorar" className="btn btn-primary btn-sm">
                  <Globe size={15} /> Abrir Mapa 3D
                </Link>
              </div>

              {loadingLive && parkBulletins.length === 0 ? (
                <div className="loading-container">
                  <div className="spinner"></div>
                  <p className="loading-text">Consultando estações meteorológicas nos 12 polos do Brasil...</p>
                </div>
              ) : (
                <div className="live-parks-grid">
                  {parkBulletins.map((park) => (
                    <article key={park.id} className={`card park-bulletin-card status-${park.statusLevel}`}>
                      <div className="park-bulletin-head">
                        <div>
                          <h3>{park.nome}</h3>
                          <span className="park-bulletin-loc">
                            <MapPin size={13} /> {park.cidade}, {park.uf}
                          </span>
                        </div>
                        <span className={`park-status-pill status-${park.statusLevel}`}>{park.statusLabel}</span>
                      </div>

                      <div className="park-metrics-row">
                        <div className="park-metric">
                          <Sun size={15} />
                          <strong className="mono">{park.tempC}°C</strong>
                          <small>{park.conditionPt}</small>
                        </div>
                        <div className="park-metric">
                          <CloudRain size={15} />
                          <strong className="mono">{park.rainProbToday}%</strong>
                          <small>Chuva hoje ({park.rainTodayMm} mm)</small>
                        </div>
                        <div className="park-metric">
                          <Droplets size={15} />
                          <strong className="mono">{park.humidity}%</strong>
                          <small>Umidade</small>
                        </div>
                        <div className="park-metric">
                          <Wind size={15} />
                          <strong className="mono">{park.windKmh} km/h</strong>
                          <small>Vento • UV {park.uvMax}</small>
                        </div>
                      </div>

                      <p className="park-safety-tip">{park.safetyTip}</p>

                      <div className="park-bulletin-actions">
                        <Link to={`/explorar?regiao=${park.exploreRegion}`} className="btn btn-primary btn-sm">
                          <Globe size={14} /> Ver no Earth 3D
                        </Link>
                        <Link to={`/trilhas/${park.trailId}`} className="btn btn-outline btn-sm park-detail-btn">
                          Guia &amp; Pousadas
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: COMMUNITY POSTS & REPORTS */}
          {activeTab === 'posts' && (
            <div className="posts-section">
              <div className="posts-toolbar">
                <div className="posts-filter-pills">
                  {POST_TYPES.map((t) => (
                    <button
                      type="button"
                      key={t.key || 'all'}
                      className={`filter-pill ${filterTipo === t.key ? 'active' : ''}`}
                      onClick={() => setFilterTipo(t.key)}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowNewForm(!showNewForm)}>
                  <Plus size={15} /> {showNewForm ? 'Fechar' : 'Nova Publicação'}
                </button>
              </div>

              {showNewForm && (
                <form onSubmit={handleCreatePost} className="card new-post-card">
                  <h2>Compartilhar Relato ou Notícia ao Vivo</h2>
                  <div className="new-post-grid">
                    <div className="form-group">
                      <label className="form-label">Título</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Ex.: Condições hoje no Salto Corumbá ou Ibitipoca"
                        value={newPost.titulo}
                        onChange={(e) => setNewPost({ ...newPost, titulo: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Categoria</label>
                      <select
                        className="form-select"
                        value={newPost.tipo}
                        onChange={(e) => setNewPost({ ...newPost, tipo: e.target.value })}
                      >
                        <option value="relato">Relato de Trilha</option>
                        <option value="alerta">Alerta de Segurança</option>
                        <option value="dica">Dica de Equipamento</option>
                        <option value="pergunta">Pergunta</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Trilha relacionada (opcional)</label>
                    <select
                      className="form-select"
                      value={newPost.trilha_id}
                      onChange={(e) => setNewPost({ ...newPost, trilha_id: e.target.value })}
                    >
                      <option value="">Geral / Todo o Brasil</option>
                      {trails.map((t) => (
                        <option key={t._id} value={t._id}>
                          {t.nome} ({t.localizacao?.municipio}/{t.localizacao?.estado || 'GO'})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Relato / Mensagem</label>
                    <textarea
                      rows="4"
                      className="form-textarea"
                      placeholder="Conte como estava a trilha hoje, nível da água, acesso, pousadas ou deixe sua dúvida..."
                      value={newPost.conteudo}
                      onChange={(e) => setNewPost({ ...newPost, conteudo: e.target.value })}
                      required
                    />
                  </div>

                  <button type="submit" className="btn btn-primary">
                    <Send size={15} /> Publicar Agora no Fórum
                  </button>
                </form>
              )}

              {loadingPosts ? (
                <div className="loading-container">
                  <div className="spinner"></div>
                  <p className="loading-text">Carregando publicações...</p>
                </div>
              ) : posts.length === 0 ? (
                <div className="card">
                  <p>Nenhuma publicação nessa categoria ainda.</p>
                </div>
              ) : (
                <div className="forum-posts-list">
                  {posts.map((post) => (
                    <article key={post._id} className="card forum-post-card">
                      <div className="post-meta-top">
                        <div>
                          <strong>{post.usuario_id?.nome || 'Explorador'}</strong>
                          <small> • {formatRelativePt(post.createdAt)}</small>
                          {post.trilha_id?.nome && (
                            post.trilha_id?._id ? (
                              <Link to={`/trilhas/${post.trilha_id._id}`} className="post-trail-tag">
                                {' '}• {post.trilha_id.nome}
                              </Link>
                            ) : (
                              <span className="post-trail-tag"> • {post.trilha_id.nome}</span>
                            )
                          )}
                        </div>
                        <span
                          className={`badge ${
                            post.tipo === 'alerta'
                              ? 'badge-danger'
                              : post.tipo === 'dica'
                              ? 'badge-info'
                              : post.tipo === 'pergunta'
                              ? 'badge-warning'
                              : 'badge-success'
                          }`}
                        >
                          {post.tipo}
                        </span>
                      </div>

                      <h3>{post.titulo}</h3>
                      <p className="post-body">{post.conteudo}</p>

                      <div className="post-actions-row">
                        <button
                          type="button"
                          className={`post-action-btn ${post._localLiked ? 'liked' : ''}`}
                          onClick={() => handleLike(post._id)}
                        >
                          <Heart size={14} /> {post.likes || 0}
                        </button>
                        <button
                          type="button"
                          className="post-action-btn"
                          onClick={() => setOpenCommentsId(openCommentsId === post._id ? null : post._id)}
                        >
                          <MessageSquare size={14} /> {(post.comentarios || []).length} comentários
                        </button>
                      </div>

                      {openCommentsId === post._id && (
                        <div className="post-comments-box">
                          {(post.comentarios || []).map((c) => (
                            <div key={c._id} className="post-comment-item">
                              <strong>{c.usuario_id?.nome || 'Trilheiro'}: </strong>
                              <span>{c.texto}</span>
                            </div>
                          ))}
                          <form onSubmit={(e) => handleAddComment(e, post._id)} className="post-comment-form">
                            <input
                              type="text"
                              className="form-input"
                              placeholder="Escreva um comentário ao vivo..."
                              value={commentDraft}
                              onChange={(e) => setCommentDraft(e.target.value)}
                            />
                            <button type="submit" className="btn btn-primary btn-sm">
                              Responder
                            </button>
                          </form>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: LIVE MULTI-ROOM CHAT */}
          {activeTab === 'chat' && (
            <div className="chat-section">
              <div className="chat-main-col">
                <div className="chat-room-pills">
                  {CHAT_ROOMS.map((room) => (
                    <button
                      key={room.id}
                      type="button"
                      className={`chat-room-pill ${chatRoomId === room.id ? 'active' : ''}`}
                      onClick={() => setChatRoomId(room.id)}
                    >
                      <strong>{room.label}</strong>
                      <small>{room.desc}</small>
                    </button>
                  ))}
                </div>

                <Chat
                  roomId={activeChatRoom.id}
                  roomType="ao vivo"
                  roomName={`Chat Ao Vivo — ${activeChatRoom.label}`}
                />
              </div>

              <div className="chat-info card">
                <h3>Sobre o Chat Ao Vivo</h3>
                <ul>
                  <li>Salas dedicadas por região para os 27 estados do Brasil</li>
                  <li>Compartilhe condições reais do dia nas cachoeiras e serras</li>
                  <li>Combine caronas, guias credenciados e grupos de travessia</li>
                  <li>Confira os alertas do INMET antes de entrar em cânions</li>
                  <li>Respeite todos os participantes da comunidade</li>
                </ul>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Forum;
