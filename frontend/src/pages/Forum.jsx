import React, { useEffect, useState } from 'react';
import { Heart, MessageSquare, Plus, Send, Users } from 'lucide-react';
import Chat from '../components/Chat';
import { useAuth } from '../context/AuthContext';
import { forumAPI, trailAPI } from '../services/api';
import './Forum.css';

const POST_TYPES = [
  { key: '', label: 'Todos' },
  { key: 'relato', label: 'Relatos' },
  { key: 'alerta', label: 'Alertas' },
  { key: 'dica', label: 'Dicas' },
  { key: 'pergunta', label: 'Dúvidas' }
];

const Forum = () => {
  const { isAuthenticated, loginAsDemo } = useAuth();
  const [activeTab, setActiveTab] = useState('posts');
  const [filterTipo, setFilterTipo] = useState('');
  const [posts, setPosts] = useState([]);
  const [trails, setTrails] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [showNewForm, setShowNewForm] = useState(false);
  const [newPost, setNewPost] = useState({ titulo: '', tipo: 'relato', trilha_id: '', conteudo: '' });
  const [openCommentsId, setOpenCommentsId] = useState(null);
  const [commentDraft, setCommentDraft] = useState('');

  useEffect(() => {
    loadPosts();
  }, [filterTipo]);

  useEffect(() => {
    trailAPI.getAll().then((res) => setTrails(res.data?.data || [])).catch(() => {});
  }, []);

  const loadPosts = async () => {
    setLoadingPosts(true);
    try {
      const res = await forumAPI.getPosts(filterTipo ? { tipo: filterTipo } : {});
      setPosts(res.data?.data || []);
    } catch (err) {
      console.error('Erro carregando posts:', err);
    } finally {
      setLoadingPosts(false);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newPost.titulo.trim() || !newPost.conteudo.trim()) return;
    if (!isAuthenticated) loginAsDemo();
    await forumAPI.create(newPost);
    setNewPost({ titulo: '', tipo: 'relato', trilha_id: '', conteudo: '' });
    setShowNewForm(false);
    await loadPosts();
  };

  const handleLike = async (postId) => {
    if (!isAuthenticated) loginAsDemo();
    await forumAPI.toggleLike(postId);
    await loadPosts();
  };

  const handleAddComment = async (e, postId) => {
    e.preventDefault();
    if (!commentDraft.trim()) return;
    if (!isAuthenticated) loginAsDemo();
    await forumAPI.addComment(postId, commentDraft.trim());
    setCommentDraft('');
    await loadPosts();
  };

  return (
    <div className="forum-page page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">
            <MessageSquare size={28} /> Comunidade Trilhas Brasil
          </h1>
          <p className="page-subtitle">
            Relatos de condições atuais, alertas de cabeça d'água, dicas de equipamento e chat em tempo real
          </p>
        </div>

        <div className="forum-tabs">
          <button
            type="button"
            className={`tab-button ${activeTab === 'posts' ? 'active' : ''}`}
            onClick={() => setActiveTab('posts')}
          >
            <Users size={16} /> Posts da Comunidade
          </button>
          <button
            type="button"
            className={`tab-button ${activeTab === 'chat' ? 'active' : ''}`}
            onClick={() => setActiveTab('chat')}
          >
            <MessageSquare size={16} /> Chat Geral
          </button>
        </div>

        <div className="forum-content">
          {activeTab === 'chat' ? (
            <div className="chat-section">
              <Chat
                roomId="geral"
                roomType="geral"
                roomName="Chat Geral - Trilhas Brasil"
              />
              <div className="chat-info card">
                <h3>Sobre o Chat</h3>
                <ul>
                  <li>Converse com trilheiros de todos os 27 estados do Brasil</li>
                  <li>Compartilhe condições recentes da trilha e cachoeiras</li>
                  <li>Combine caronas e grupos guiados</li>
                  <li>Tire dúvidas sobre acessos e parques</li>
                  <li>Respeite todos os participantes</li>
                </ul>
              </div>
            </div>
          ) : (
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
                  <h2>Compartilhar com a Comunidade</h2>
                  <div className="new-post-grid">
                    <div className="form-group">
                      <label className="form-label">Título</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Ex.: Condições atuais da Cachoeira Santa Bárbara"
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
                      placeholder="Conte como estava a trilha, sinalização, pontos de água, acesso ou deixe sua dúvida..."
                      value={newPost.conteudo}
                      onChange={(e) => setNewPost({ ...newPost, conteudo: e.target.value })}
                      required
                    />
                  </div>

                  <button type="submit" className="btn btn-primary">
                    <Send size={15} /> Publicar no Fórum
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
                          <small> • {new Date(post.createdAt).toLocaleDateString('pt-BR')}</small>
                          {post.trilha_id?.nome && (
                            <span className="post-trail-tag"> • {post.trilha_id.nome}</span>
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
                              placeholder="Escreva um comentário..."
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
        </div>
      </div>
    </div>
  );
};

export default Forum;
