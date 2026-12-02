import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Download,
  Edit3,
  Footprints,
  Heart,
  LogOut,
  MapPin,
  Route,
  Save,
  User
} from 'lucide-react';
import { formatDifficulty } from '../components/CategoryIcon';
import { useAuth } from '../context/AuthContext';
import { emergencyAPI, forumAPI, recordingAPI, trailAPI } from '../services/api';
import './Profile.css';

const Profile = () => {
  const { user, isAuthenticated, loginAsDemo, updateProfile, logout } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ nome: '', nivel_experiencia: 'iniciante', cidade: 'Goiânia, GO' });
  const [savedMsg, setSavedMsg] = useState('');
  const [favoriteTrails, setFavoriteTrails] = useState([]);
  const [recordings, setRecordings] = useState([]);
  const [forumCount, setForumCount] = useState(0);
  const [sosCount, setSosCount] = useState(0);

  useEffect(() => {
    if (user) {
      setForm({
        nome: user.nome || 'Explorador',
        nivel_experiencia: user.nivel_experiencia || 'intermediario',
        cidade: user.cidade || 'Goiânia, GO'
      });
    }
    loadProfileData();
  }, [user]);

  const loadProfileData = async () => {
    try {
      const [trailsRes, recRes, forumRes, sosRes] = await Promise.all([
        trailAPI.getAll(),
        recordingAPI.getAll(),
        forumAPI.getPosts(),
        emergencyAPI.getUserEmergencies()
      ]);
      const allTrails = trailsRes.data?.data || [];
      let favIds = [];
      try {
        favIds = JSON.parse(localStorage.getItem('tg_favorites') || '[]');
      } catch {
        favIds = [];
      }
      setFavoriteTrails(allTrails.filter((t) => favIds.includes(t._id)));
      setRecordings(recRes.data?.data || []);
      setForumCount((forumRes.data?.data || []).length);
      setSosCount((sosRes.data?.data || []).length);
    } catch (err) {
      console.error('Erro ao carregar perfil:', err);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const res = await updateProfile(form);
    if (res.success) {
      setEditing(false);
      setSavedMsg('Perfil atualizado!');
      setTimeout(() => setSavedMsg(''), 2500);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="profile-page page">
        <div className="container">
          <div className="card profile-guest-card">
            <Footprints size={44} className="guest-icon" />
            <h1>Acesse seu Perfil de Trilheiro</h1>
            <p>
              Salve suas trilhas favoritas em Goiás, exporte gravações GPS em GPX e acompanhe suas conquistas no Cerrado.
            </p>
            <div className="guest-actions">
              <button type="button" className="btn btn-primary btn-lg" onClick={loginAsDemo}>
                <User size={18} /> Entrar em Modo Explorador (1 clique)
              </button>
              <Link to="/login" className="btn btn-outline btn-lg">
                Fazer Login
              </Link>
              <Link to="/register" className="btn btn-secondary btn-lg">
                Criar Conta
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const totalKm = recordings.reduce((acc, r) => acc + Number(r.estatisticas?.distancia_total || 0), 0);
  const badges = [
    {
      id: 'b1',
      titulo: 'Primeiro Passo no Cerrado',
      desc: 'Entrou na comunidade Trilhas de Goiás',
      unlocked: true
    },
    {
      id: 'b2',
      titulo: 'Colecionador dos Veadeiros',
      desc: 'Favoritou pelo menos 1 trilha em Goiás',
      unlocked: favoriteTrails.length >= 1
    },
    {
      id: 'b3',
      titulo: 'Cartógrafo GPX',
      desc: 'Registrou pelo menos 1 trilha via GPS',
      unlocked: recordings.length >= 1
    },
    {
      id: 'b4',
      titulo: 'Guardião Prevenido',
      desc: 'Configurou contatos ou testou o sistema SOS',
      unlocked: sosCount >= 1 || JSON.parse(localStorage.getItem('tg_emergency_contacts') || '[]').length >= 1
    },
    {
      id: 'b5',
      titulo: 'Voz da Comunidade',
      desc: 'Participou do fórum com publicações',
      unlocked: forumCount > 4
    }
  ];

  const unlockedCount = badges.filter((b) => b.unlocked).length;
  const initials = (user.nome || 'TG')
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  return (
    <div className="profile-page page">
      <div className="container">
        <div className="card profile-hero-card">
          <div className="profile-identity">
            <div className="profile-avatar-circle">{initials}</div>
            <div>
              <h1>{user.nome}</h1>
              <p className="profile-meta">
                <span>{user.email}</span> •{' '}
                <span className="badge badge-success">{user.nivel_experiencia || 'intermediario'}</span> •{' '}
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <MapPin size={14} /> {user.cidade || 'Goiás, Brasil'}
                </span>
              </p>
              {savedMsg && <span className="saved-pill">{savedMsg}</span>}
            </div>
          </div>

          <div className="profile-hero-actions">
            <button type="button" className="btn btn-outline btn-sm edit-toggle-btn" onClick={() => setEditing(!editing)}>
              <Edit3 size={14} /> {editing ? 'Cancelar' : 'Editar Perfil'}
            </button>
            <button type="button" className="btn btn-danger btn-sm" onClick={logout}>
              <LogOut size={14} /> Sair
            </button>
          </div>
        </div>

        {editing && (
          <form onSubmit={handleSave} className="card edit-profile-card">
            <h2>Atualizar Dados</h2>
            <div className="edit-grid">
              <div className="form-group">
                <label className="form-label">Nome</label>
                <input
                  type="text"
                  className="form-input"
                  value={form.nome}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Nível de Experiência</label>
                <select
                  className="form-select"
                  value={form.nivel_experiencia}
                  onChange={(e) => setForm({ ...form, nivel_experiencia: e.target.value })}
                >
                  <option value="iniciante">Iniciante</option>
                  <option value="intermediario">Intermediário</option>
                  <option value="avancado">Avançado</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Cidade / UF</label>
                <input
                  type="text"
                  className="form-input"
                  value={form.cidade}
                  onChange={(e) => setForm({ ...form, cidade: e.target.value })}
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-sm">
              <Save size={14} /> Salvar Alterações
            </button>
          </form>
        )}

        {/* KPI Cards */}
        <div className="profile-kpis">
          <div className="card kpi-card">
            <Heart size={24} className="kpi-icon fav" />
            <strong className="mono">{favoriteTrails.length}</strong>
            <span>Trilhas Favoritas</span>
          </div>
          <div className="card kpi-card">
            <Route size={24} className="kpi-icon rec" />
            <strong className="mono">{recordings.length}</strong>
            <span>Gravações GPS</span>
          </div>
          <div className="card kpi-card">
            <Footprints size={24} className="kpi-icon km" />
            <strong className="mono">{totalKm.toFixed(1)} km</strong>
            <span>Km Registrados</span>
          </div>
          <div className="card kpi-card">
            <Award size={24} className="kpi-icon badge-ic" />
            <strong className="mono">
              {unlockedCount}/{badges.length}
            </strong>
            <span>Conquistas do Cerrado</span>
          </div>
        </div>

        {/* Badges */}
        <div className="card section-block">
          <h2>
            <Award size={20} /> Conquistas do Cerrado
          </h2>
          <div className="badges-grid">
            {badges.map((b) => (
              <div key={b.id} className={`badge-item ${b.unlocked ? 'unlocked' : 'locked'}`}>
                <div className="badge-status">{b.unlocked ? 'Conquistado' : 'Bloqueado'}</div>
                <strong>{b.titulo}</strong>
                <p>{b.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="profile-two-col">
          {/* Favorites */}
          <div className="card">
            <h2>
              <Heart size={18} /> Minhas Trilhas Favoritas
            </h2>
            {favoriteTrails.length === 0 ? (
              <div className="empty-mini">
                <p>Você ainda não favoritou nenhuma trilha.</p>
                <Link to="/trilhas" className="btn btn-primary btn-sm">
                  Explorar Catálogo
                </Link>
              </div>
            ) : (
              <div className="mini-list">
                {favoriteTrails.map((t) => (
                  <Link key={t._id} to={`/trilhas/${t._id}`} className="mini-list-row">
                    <div>
                      <strong>{t.nome}</strong>
                      <span>
                        {t.localizacao?.municipio} • {t.extensao_km} km
                      </span>
                    </div>
                    <span className="badge badge-info">{formatDifficulty(t.dificuldade)}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Recorded GPS tracks */}
          <div className="card">
            <h2>
              <Route size={18} /> Minhas Gravações GPS
            </h2>
            {recordings.length === 0 ? (
              <div className="empty-mini">
                <p>Nenhuma trilha gravada ainda.</p>
                <Link to="/gravar" className="btn btn-primary btn-sm">
                  Abrir Gravador GPS
                </Link>
              </div>
            ) : (
              <div className="mini-list">
                {recordings.map((rec) => (
                  <div key={rec._id} className="mini-list-row">
                    <div>
                      <strong>{rec.nome}</strong>
                      <span>
                        {Number(rec.estatisticas?.distancia_total || 0).toFixed(2)} km •{' '}
                        {Math.round(rec.estatisticas?.tempo_total || 0)} min •{' '}
                        {rec.pontos_gps?.length || 0} pts
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm edit-toggle-btn"
                      onClick={() => recordingAPI.downloadGPX(rec)}
                    >
                      <Download size={14} /> GPX
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
