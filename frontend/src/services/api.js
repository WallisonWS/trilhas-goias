import axios from 'axios';
import {
  GOIAS_TRAILS,
  INITIAL_REVIEWS,
  INITIAL_FORUM_POSTS,
  buildGPXXml,
  triggerGPXDownload
} from '../data/goiasTrailsData';
import { getSeedReviewsForTrail } from '../data/reviewsGenerator';
import { readLiveTrailsCache } from './geoAPIs';
import { publishLiveCommunityEvent } from './liveFeedAPI';

const HAS_CONFIGURED_BACKEND = Boolean(import.meta.env.VITE_API_URL);
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 3000,
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token && !token.startsWith('demo-')) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && HAS_CONFIGURED_BACKEND) {
      localStorage.removeItem('token');
    }
    return Promise.reject(error);
  }
);

const readStore = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeStore = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
};

const ok = (data) => Promise.resolve({ data: { success: true, data } });

const getActiveLocalUser = () =>
  readStore('tg_demo_user', {
    _id: 'demo-user-goias',
    id: 'demo-user-goias',
    nome: 'Explorador do Cerrado',
    email: 'explorador@trilhasbrasil.app',
    nivel_experiencia: 'intermediario',
    cidade: 'Goiânia, GO',
    foto_perfil: 'https://ui-avatars.com/api/?name=Explorador+Cerrado&background=2E7D32&color=fff'
  });

async function withFallback(remoteCall, localCall) {
  if (!HAS_CONFIGURED_BACKEND && localStorage.getItem('tg_force_backend') !== '1') {
    return localCall();
  }
  try {
    return await remoteCall();
  } catch (err) {
    if (!err.response || err.code === 'ECONNABORTED' || err.response?.status >= 500 || err.response?.status === 404) {
      return localCall();
    }
    throw err;
  }
}

// ---------- Local Trail Filtering ----------
function filterLocalTrails(params = {}) {
  const byId = new Map();
  [...GOIAS_TRAILS, ...readStore('tg_custom_trails', []), ...readLiveTrailsCache()].forEach((t) => {
    if (t && t._id && !byId.has(t._id)) byId.set(t._id, t);
  });
  let list = Array.from(byId.values());
  if (params.search) {
    const q = params.search.toLowerCase();
    list = list.filter(
      (t) =>
        t.nome.toLowerCase().includes(q) ||
        t.descricao.toLowerCase().includes(q) ||
        t.localizacao?.municipio?.toLowerCase().includes(q) ||
        t.localizacao?.regiao?.toLowerCase().includes(q)
    );
  }
  if (params.tipo) list = list.filter((t) => t.tipo === params.tipo);
  if (params.dificuldade) list = list.filter((t) => t.dificuldade === params.dificuldade);
  if (params.estado) list = list.filter((t) => (t.localizacao?.estado || 'GO') === params.estado);
  if (params.municipio) list = list.filter((t) => t.localizacao?.municipio === params.municipio);
  if (params.categoria) list = list.filter((t) => t.categoria === params.categoria);

  if (params.sort === '-estatisticas.popularidade') {
    list.sort((a, b) => (b.estatisticas?.popularidade || 0) - (a.estatisticas?.popularidade || 0));
  }
  if (params.limit) {
    list = list.slice(0, Number(params.limit));
  }
  return list;
}

// ---------- Trail API ----------
export const trailAPI = {
  getAll: (params = {}) =>
    withFallback(
      () => api.get('/trails', { params }),
      () => ok(filterLocalTrails(params))
    ),
  getById: (id) =>
    withFallback(
      () => api.get(`/trails/${id}`),
      () => {
        const all = filterLocalTrails();
        const found = all.find((t) => t._id === id) || null;
        return ok(found);
      }
    ),
  getNearby: (longitude, latitude, maxDistance = 150000) =>
    withFallback(
      () => api.get('/trails/nearby', { params: { longitude, latitude, maxDistance } }),
      () => ok(filterLocalTrails())
    ),
  create: (data) =>
    withFallback(
      () => api.post('/trails', data),
      () => {
        const custom = readStore('tg_custom_trails', []);
        const created = { ...data, _id: `custom-${Date.now()}` };
        writeStore('tg_custom_trails', [created, ...custom]);
        return ok(created);
      }
    ),
  update: (id, data) => api.put(`/trails/${id}`, data),
  delete: (id) => api.delete(`/trails/${id}`),
  getStats: (id) =>
    withFallback(
      () => api.get(`/trails/${id}/stats`),
      () => {
        const t = filterLocalTrails().find((x) => x._id === id);
        return ok(t?.estatisticas || {});
      }
    )
};

// ---------- Review API ----------
export const reviewAPI = {
  getTrailReviews: (trailId, params = {}) =>
    withFallback(
      () => api.get(`/reviews/trail/${trailId}`, { params }),
      () => {
        const userStored = readStore('tg_user_reviews', {});
        const legacyStored = readStore('tg_reviews', {});
        const likedMap = readStore('tg_review_likes', {});
        const trailObj = filterLocalTrails().find((t) => t._id === trailId) || { _id: trailId, nome: trailId, localizacao: { municipio: 'Brasil', estado: 'BR' } };
        const seeded = getSeedReviewsForTrail(trailObj);
        const userList = userStored[trailId] || [];
        // Keep any legacy user-created reviews (rev-*) without duplicating seeded ones
        const legacyUserOnly = (legacyStored[trailId] || []).filter(
          (r) => String(r._id || '').startsWith('rev-') && !userList.some((u) => u._id === r._id)
        );
        const merged = [...userList, ...legacyUserOnly, ...seeded].map((r) => {
          const liked = Boolean(likedMap[r._id]);
          return {
            ...r,
            _localLiked: liked,
            likes: (r.likes || 0) + (liked ? 1 : 0)
          };
        });
        return ok(merged);
      }
    ),
  getUserReviews: () =>
    withFallback(
      () => api.get('/reviews/user'),
      () => {
        const all = readStore('tg_user_reviews', {});
        return ok(Object.values(all).flat());
      }
    ),
  create: (data) =>
    withFallback(
      () => api.post('/reviews', data),
      () => {
        const user = getActiveLocalUser();
        const all = readStore('tg_user_reviews', {});
        const list = all[data.trilha_id] || [];
        const newReview = {
          _id: `rev-${Date.now()}`,
          usuario_id: {
            _id: user._id,
            nome: user.nome,
            nivel_experiencia: user.nivel_experiencia || 'intermediario',
            foto_perfil: user.foto_perfil || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.nome)}&background=2E7D32&color=fff`
          },
          avaliacao: Number(data.avaliacao) || 5,
          quando: data.quando || 'Hoje',
          comentario: data.comentario,
          dicas: data.dicas || '',
          likes: 0,
          verified: true,
          createdAt: new Date().toISOString()
        };
        all[data.trilha_id] = [newReview, ...list];
        writeStore('tg_user_reviews', all);
        publishLiveCommunityEvent('review_added', { trailId: data.trilha_id });
        return ok(newReview);
      }
    ),
  update: (id, data) => api.put(`/reviews/${id}`, data),
  delete: (id) => api.delete(`/reviews/${id}`),
  toggleLike: (id) =>
    withFallback(
      () => api.post(`/reviews/${id}/like`),
      () => {
        const likedMap = readStore('tg_review_likes', {});
        likedMap[id] = !likedMap[id];
        writeStore('tg_review_likes', likedMap);
        return ok({ liked: likedMap[id] });
      }
    )
};

// ---------- Forum API ----------
export const forumAPI = {
  getPosts: (params = {}) =>
    withFallback(
      () => api.get('/forum', { params }),
      () => {
        let posts = readStore('tg_forum_posts', INITIAL_FORUM_POSTS);
        if (params.tipo) posts = posts.filter((p) => p.tipo === params.tipo);
        return ok(posts);
      }
    ),
  getPost: (id) =>
    withFallback(
      () => api.get(`/forum/${id}`),
      () => {
        const posts = readStore('tg_forum_posts', INITIAL_FORUM_POSTS);
        return ok(posts.find((p) => p._id === id) || null);
      }
    ),
  getUserPosts: () =>
    withFallback(
      () => api.get('/forum/user'),
      () => ok(readStore('tg_forum_posts', INITIAL_FORUM_POSTS))
    ),
  create: (data) =>
    withFallback(
      () => api.post('/forum', data),
      () => {
        const user = getActiveLocalUser();
        const posts = readStore('tg_forum_posts', INITIAL_FORUM_POSTS);
        const linkedTrail = data.trilha_id
          ? GOIAS_TRAILS.find((t) => t._id === data.trilha_id) || null
          : null;
        const created = {
          _id: `post-${Date.now()}`,
          titulo: data.titulo,
          conteudo: data.conteudo,
          tipo: data.tipo || 'relato',
          trilha_id: linkedTrail
            ? { _id: linkedTrail._id, nome: linkedTrail.nome, localizacao: linkedTrail.localizacao }
            : null,
          usuario_id: { _id: user._id, nome: user.nome, nivel_experiencia: user.nivel_experiencia || 'intermediario' },
          likes: 0,
          liked_by: [],
          comentarios: [],
          createdAt: new Date().toISOString()
        };
        writeStore('tg_forum_posts', [created, ...posts]);
        return ok(created);
      }
    ),
  update: (id, data) => api.put(`/forum/${id}`, data),
  delete: (id) => api.delete(`/forum/${id}`),
  addComment: (id, texto) =>
    withFallback(
      () => api.post(`/forum/${id}/comment`, { texto }),
      () => {
        const user = getActiveLocalUser();
        const posts = readStore('tg_forum_posts', INITIAL_FORUM_POSTS);
        let comments = [];
        const next = posts.map((p) => {
          if (p._id === id) {
            const c = { _id: `c-${Date.now()}`, usuario_id: { nome: user.nome }, texto, createdAt: new Date().toISOString() };
            p.comentarios = [...(p.comentarios || []), c];
            comments = p.comentarios;
          }
          return p;
        });
        writeStore('tg_forum_posts', next);
        return ok(comments);
      }
    ),
  toggleLike: (id) =>
    withFallback(
      () => api.post(`/forum/${id}/like`),
      () => {
        const posts = readStore('tg_forum_posts', INITIAL_FORUM_POSTS);
        let likes = 0;
        let liked = false;
        const next = posts.map((p) => {
          if (p._id === id) {
            const wasLiked = Boolean(p._localLiked);
            p._localLiked = !wasLiked;
            p.likes = Math.max(0, (p.likes || 0) + (wasLiked ? -1 : 1));
            likes = p.likes;
            liked = p._localLiked;
          }
          return p;
        });
        writeStore('tg_forum_posts', next);
        return ok({ likes, liked });
      }
    )
};

// ---------- Emergency SOS API ----------
export const emergencyAPI = {
  createSOS: (data) =>
    withFallback(
      () => api.post('/emergency/sos', data),
      () => {
        const list = readStore('tg_emergencies', []);
        const created = {
          _id: `sos-${Date.now()}`,
          ...data,
          status: 'ativo',
          createdAt: new Date().toISOString()
        };
        writeStore('tg_emergencies', [created, ...list]);
        return ok(created);
      }
    ),
  getUserEmergencies: (status) =>
    withFallback(
      () => api.get('/emergency/user', { params: { status } }),
      () => {
        let list = readStore('tg_emergencies', []);
        if (status) list = list.filter((e) => e.status === status);
        return ok(list);
      }
    ),
  getEmergency: (id) =>
    withFallback(
      () => api.get(`/emergency/${id}`),
      () => ok(readStore('tg_emergencies', []).find((e) => e._id === id) || null)
    ),
  resolve: (id, notas = '') =>
    withFallback(
      () => api.put(`/emergency/${id}/resolve`, { notas }),
      () => {
        const list = readStore('tg_emergencies', []).map((e) =>
          e._id === id ? { ...e, status: 'resolvido', notas, resolvedAt: new Date().toISOString() } : e
        );
        writeStore('tg_emergencies', list);
        return ok(list.find((e) => e._id === id));
      }
    ),
  cancel: (id) =>
    withFallback(
      () => api.put(`/emergency/${id}/cancel`),
      () => {
        const list = readStore('tg_emergencies', []).map((e) =>
          e._id === id ? { ...e, status: 'cancelado' } : e
        );
        writeStore('tg_emergencies', list);
        return ok(list.find((e) => e._id === id));
      }
    ),
  getActive: () =>
    withFallback(
      () => api.get('/emergency/active'),
      () => ok(readStore('tg_emergencies', []).filter((e) => e.status === 'ativo'))
    )
};

// ---------- Recording GPS API ----------
export const recordingAPI = {
  start: (data) =>
    withFallback(
      () => api.post('/recordings/start', data),
      () => {
        const recs = readStore('tg_recordings', []);
        const created = {
          _id: `rec-${Date.now()}`,
          nome: data.nome || 'Trilha no Brasil',
          atividade: data.atividade || 'Trekking',
          status: 'gravando',
          data_inicio: new Date().toISOString(),
          pontos_gps: []
        };
        writeStore('tg_recordings', [created, ...recs]);
        return ok(created);
      }
    ),
  addPoint: (recordingId, point) =>
    withFallback(
      () => api.post(`/recordings/${recordingId}/points`, point),
      () => ok({ totalPoints: 1 })
    ),
  pause: (recordingId) =>
    withFallback(
      () => api.put(`/recordings/${recordingId}/pause`),
      () => ok({ status: 'pausado' })
    ),
  stop: (recordingId, payload) =>
    withFallback(
      () => api.put(`/recordings/${recordingId}/stop`, payload),
      () => {
        const recs = readStore('tg_recordings', []);
        const created = {
          _id: recordingId || `rec-${Date.now()}`,
          nome: payload.nome || 'Trilha Gravada no Cerrado',
          descricao: payload.descricao || '',
          atividade: payload.atividade || 'Trekking',
          status: 'finalizado',
          data_inicio: payload.data_inicio || new Date().toISOString(),
          data_fim: new Date().toISOString(),
          pontos_gps: payload.pontos_gps || [],
          estatisticas: payload.estatisticas || { distancia_total: 0, tempo_total: 0, velocidade_media: 0, ganho_elevacao: 0 }
        };
        const exists = recs.some((r) => r._id === created._id);
        const next = exists ? recs.map((r) => (r._id === created._id ? created : r)) : [created, ...recs];
        writeStore('tg_recordings', next);
        return ok(created);
      }
    ),
  getAll: () =>
    withFallback(
      () => api.get('/recordings'),
      () => ok(readStore('tg_recordings', []))
    ),
  downloadGPX: (recording) => {
    const xml = buildGPXXml(recording.nome, recording.pontos_gps || [], recording.descricao || recording.atividade);
    triggerGPXDownload(recording.nome || 'gravacao-trilhas-brasil', xml);
  }
};

// ---------- Chat API ----------
export const chatAPI = {
  getMessages: (roomId) =>
    withFallback(
      () => api.get(`/chat/${roomId}`),
      () => ok(readStore(`tg_chat_${roomId}`, []))
    ),
  sendMessage: (roomId, payload) =>
    withFallback(
      () => api.post(`/chat/${roomId}`, payload),
      () => {
        const user = getActiveLocalUser();
        const msgs = readStore(`tg_chat_${roomId}`, []);
        const created = {
          _id: `msg-${Date.now()}`,
          sala_id: roomId,
          usuario_id: { _id: user._id, nome: user.nome, foto_perfil: user.foto_perfil },
          mensagem: payload.mensagem,
          createdAt: new Date().toISOString()
        };
        writeStore(`tg_chat_${roomId}`, [...msgs, created]);
        return ok(created);
      }
    )
};

// ---------- Auth API ----------
export const authAPI = {
  register: (data) =>
    withFallback(
      () => api.post('/auth/register', data),
      () => {
        const user = {
          _id: `user-${Date.now()}`,
          id: `user-${Date.now()}`,
          nome: data.nome,
          email: data.email,
          nivel_experiencia: data.nivel_experiencia || 'iniciante',
          cidade: data.cidade || 'Goiânia, GO',
          foto_perfil: `https://ui-avatars.com/api/?name=${encodeURIComponent(data.nome || 'Trilheiro')}&background=2E7D32&color=fff`
        };
        writeStore('tg_demo_user', user);
        return ok({ token: 'demo-local-token', user });
      }
    ),
  login: (data) =>
    withFallback(
      () => api.post('/auth/login', data),
      () => {
        const stored = readStore('tg_demo_user', null);
        const nomeFromEmail = (data.email || 'Explorador').split('@')[0];
        const user = stored && stored.email === data.email
          ? stored
          : {
              _id: 'demo-user-goias',
              id: 'demo-user-goias',
              nome: nomeFromEmail,
              email: data.email,
              nivel_experiencia: 'intermediario',
              cidade: 'Alto Paraíso, GO',
              foto_perfil: `https://ui-avatars.com/api/?name=${encodeURIComponent(nomeFromEmail)}&background=2E7D32&color=fff`
            };
        writeStore('tg_demo_user', user);
        return ok({ token: 'demo-local-token', user });
      }
    ),
  getMe: () =>
    withFallback(
      () => api.get('/auth/me'),
      () => ok(getActiveLocalUser())
    ),
  updateProfile: (data) =>
    withFallback(
      () => api.put('/auth/profile', data),
      () => {
        const next = { ...getActiveLocalUser(), ...data };
        writeStore('tg_demo_user', next);
        return ok(next);
      }
    ),
  refreshToken: (refreshToken) => api.post('/auth/refresh', { refreshToken })
};

export default api;
