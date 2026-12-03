import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Compass,
  Download,
  Edit3,
  Footprints,
  Heart,
  LogOut,
  MapPin,
  Mountain,
  Route,
  Save,
  User
} from 'lucide-react';
import { formatDifficulty } from '../components/CategoryIcon';
import BrandLogo from '../components/BrandLogo';
import { BRAZIL_STATES } from '../data/goiasTrailsData';
import { useAuth } from '../context/AuthContext';
import { emergencyAPI, forumAPI, recordingAPI, trailAPI } from '../services/api';
import './Profile.css';

const Profile = () => {
  const { user, isAuthenticated, loginAsDemo, updateProfile, logout } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ nome: '', nivel_experiencia: 'iniciante', cidade: 'Goiânia, GO' });
  const [savedMsg, setSavedMsg] = useState('');
  const [favoriteTrails, setFavoriteTrails] = useState([]);
  const [completedTrails, setCompletedTrails] = useState([]);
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
      let doneIds = [];
      try {
        favIds = JSON.parse(localStorage.getItem('tg_favorites') || '[]');
        doneIds = JSON.parse(localStorage.getItem('tg_completed_trails') || '[]');
      } catch {
        favIds = [];
        doneIds = [];
      }
      setFavoriteTrails(allTrails.filter((t) => favIds.includes(t._id)));
      setCompletedTrails(allTrails.filter((t) => doneIds.includes(t._id)));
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
            <BrandLogo size={76} animated />
            <h1>Acesse seu Perfil de Trilheiro</h1>
            <p>
              Salve suas trilhas favoritas pelo Brasil, importe e exporte gravações GPX e colecione carimbos nos 27 estados.
            </p>
            <div className="guest-actions">
              <button type="button" className="btn btn-primary btn-lg" onClick={loginAsDemo}>
                <User size={18} /> Acesso Rápido sem Senha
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

  const totalKm =
    recordings.reduce((acc, r) => acc + Number(r.estatisticas?.distancia_total || 0), 0) +
    completedTrails.reduce((acc, t) => acc + Number(t.extensao_km || 0), 0);
  const completedElev = completedTrails.reduce((acc, t) => acc + Number(t.desnivel_metros || 0), 0);

  const passportStamps = [
    {
      id: 'st-corumba',
      title: 'Salto Corumbá & Goiás',
      desc: 'Check-in em Corumbá de Goiás ou Pirenópolis (GO)',
      unlocked: completedTrails.some((t) => (t.localizacao?.municipio || '').toLowerCase().includes('corumbá') || (t.localizacao?.municipio || '').toLowerCase().includes('pirenópolis'))
    },
    {
      id: 'st-veadeiros',
      title: 'Centro-Oeste & Chapadas',
      desc: 'Check-in em Veadeiros (GO), Bonito (MS) ou Guimarães (MT)',
      unlocked: completedTrails.some((t) => ['GO', 'DF', 'MS', 'MT'].includes(t.localizacao?.estado))
    },
    {
      id: 'st-nordeste',
      title: 'Nordeste & Diamantina',
      desc: 'Check-in na Chapada Diamantina (BA), Lençóis, Noronha ou NE',
      unlocked: completedTrails.some((t) => ['BA', 'MA', 'PE', 'CE', 'PI', 'RN', 'PB', 'SE', 'AL'].includes(t.localizacao?.estado))
    },
    {
      id: 'st-sudeste',
      title: 'Sudeste, Canastra & Serras',
      desc: 'Check-in em MG, RJ, SP ou ES (Canastra, Mantiqueira, Caparaó)',
      unlocked: completedTrails.some((t) => ['MG', 'RJ', 'SP', 'ES'].includes(t.localizacao?.estado))
    },
    {
      id: 'st-sul',
      title: 'Sul, Cânions & Iguaçu',
      desc: 'Check-in em RS, SC ou PR (Itaimbezinho, Urubici, Cataratas)',
      unlocked: completedTrails.some((t) => ['RS', 'SC', 'PR'].includes(t.localizacao?.estado))
    },
    {
      id: 'st-norte',
      title: 'Norte, Jalapão & Amazônia',
      desc: 'Check-in em TO, AM, RR, PA, AP, AC ou RO',
      unlocked: completedTrails.some((t) => ['TO', 'AM', 'RR', 'PA', 'AP', 'AC', 'RO'].includes(t.localizacao?.estado))
    }
  ];
  const unlockedStampsCount = passportStamps.filter((s) => s.unlocked).length;
  const visitedStates = new Set(completedTrails.map((t) => t.localizacao?.estado).filter(Boolean));
  let emergencyContactsCount = 0;
  try {
    emergencyContactsCount = JSON.parse(localStorage.getItem('tg_emergency_contacts') || '[]').length;
  } catch {
    emergencyContactsCount = 0;
  }

  const badges = [
    {
      id: 'b1',
      titulo: 'Primeiro Passo no Brasil',
      desc: 'Entrou na comunidade Trilhas Brasil',
      unlocked: true
    },
    {
      id: 'b2',
      titulo: 'Colecionador de Trilhas',
      desc: 'Favoritou pelo menos 1 trilha ou cachoeira',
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
      unlocked: sosCount >= 1 || emergencyContactsCount >= 1
    },
    {
      id: 'b5',
      titulo: 'Voz da Comunidade',
      desc: 'Participou do fórum com publicações',
      unlocked: forumCount > 5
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
            <CheckCircle2 size={24} className="kpi-icon rec" />
            <strong className="mono">{completedTrails.length}</strong>
            <span>Trilhas Concluídas</span>
          </div>
          <div className="card kpi-card">
            <Footprints size={24} className="kpi-icon km" />
            <strong className="mono">{totalKm.toFixed(1)} km</strong>
            <span>Km Percorridos</span>
          </div>
          <div className="card kpi-card">
            <Mountain size={24} className="kpi-icon fav" />
            <strong className="mono">{completedElev} m</strong>
            <span>Desnível Acumulado</span>
          </div>
          <div className="card kpi-card">
            <Award size={24} className="kpi-icon badge-ic" />
            <strong className="mono">
              {unlockedStampsCount}/{passportStamps.length}
            </strong>
            <span>Carimbos Brasil</span>
          </div>
        </div>

        {/* Passaporte Trilhas Brasil */}
        <div className="card section-block passport-card">
          <div className="passport-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
              <BrandLogo size={46} animated />
              <div>
                <h2>Passaporte Trilhas Brasil</h2>
                <p className="passport-sub">
                  Clique em &ldquo;Fiz esta Trilha&rdquo; em qualquer cachoeira ou parque do país para carimbar regiões e os 27 estados ({visitedStates.size}/27 UFs)
                </p>
              </div>
            </div>
            <Link to="/trilhas/salto-corumba" className="btn btn-primary btn-sm">
              Fazer Check-in no Salto Corumbá
            </Link>
          </div>
          <div className="passport-stamps-grid">
            {passportStamps.map((stamp) => (
              <div key={stamp.id} className={`passport-stamp ${stamp.unlocked ? 'stamped' : 'locked'}`}>
                <span className="stamp-ring">
                  <CheckCircle2 size={18} />
                </span>
                <strong>{stamp.title}</strong>
                <small>{stamp.unlocked ? 'Carimbo Desbloqueado!' : stamp.desc}</small>
              </div>
            ))}
          </div>

          <div className="passport-states-section">
            <div className="passport-states-head">
              <h3>Mapa de Carimbos — 27 Estados do Brasil</h3>
              <span className="mono">{visitedStates.size} / 27 UFs conquistadas</span>
            </div>
            <div className="passport-uf-grid">
              {BRAZIL_STATES.map((st) => {
                const done = visitedStates.has(st.uf);
                return (
                  <Link
                    key={st.uf}
                    to={`/trilhas?uf=${st.uf}`}
                    className={`passport-uf-chip ${done ? 'visited' : ''}`}
                    title={`${st.nome} — ver trilhas`}
                  >
                    <strong className="mono">{st.uf}</strong>
                    <span>{st.nome}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        {/* Badges */}
        <div className="card section-block">
          <h2>
            <Award size={20} /> Conquistas Trilhas Brasil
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
                        {t.localizacao?.municipio}, {t.localizacao?.estado || 'GO'} • {t.extensao_km} km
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
