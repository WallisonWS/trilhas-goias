import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Radio,
  Shield,
  Trash2,
  XCircle
} from 'lucide-react';
import { emergencyAPI, trailAPI } from '../services/api';
import { GOIAS_EMERGENCY_CONTACTS } from '../data/goiasTrailsData';
import { fetchLiveInmetAlerts } from '../services/liveFeedAPI';
import './Emergency.css';

const INCIDENT_TYPES = [
  'Perdido na trilha',
  'Lesão / Queda',
  'Desidratação / Mal-estar',
  "Cabeça d'água / Incêndio"
];

const Emergency = () => {
  const [coords, setCoords] = useState({ lat: -14.1318, lng: -47.5186, accuracy: null, source: 'referência (Alto Paraíso)' });
  const [trails, setTrails] = useState([]);
  const [selectedTrail, setSelectedTrail] = useState('sertao-zen');
  const [incidentType, setIncidentType] = useState(INCIDENT_TYPES[0]);
  const [message, setMessage] = useState('');
  const [emergencies, setEmergencies] = useState([]);
  const [contacts, setContacts] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('tg_emergency_contacts') || '[]');
    } catch {
      return [];
    }
  });
  const [newContact, setNewContact] = useState({ nome: '', telefone: '', relacao: 'Familiar' });
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);
  const [inmetAlerts, setInmetAlerts] = useState([]);

  useEffect(() => {
    detectGPS();
    loadData();
    fetchLiveInmetAlerts().then((list) => setInmetAlerts(list.slice(0, 4))).catch(() => {});
  }, []);

  const loadData = async () => {
    try {
      const [tRes, eRes] = await Promise.all([trailAPI.getAll(), emergencyAPI.getUserEmergencies()]);
      setTrails(tRes.data?.data || []);
      setEmergencies(eRes.data?.data || []);
    } catch (err) {
      console.error('Erro carregando dados SOS:', err);
    }
  };

  const detectGPS = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
          accuracy: Math.round(pos.coords.accuracy),
          source: 'GPS ao vivo'
        });
      },
      () => {},
      { enableHighAccuracy: true, timeout: 5000 }
    );
  };

  const persistContacts = (next) => {
    setContacts(next);
    try {
      localStorage.setItem('tg_emergency_contacts', JSON.stringify(next));
    } catch {
      // Ignore storage error
    }
  };

  const handleAddContact = (e) => {
    e.preventDefault();
    if (!newContact.nome.trim() || !newContact.telefone.trim()) return;
    const item = { id: `ct-${Date.now()}`, ...newContact };
    persistContacts([...contacts, item]);
    setNewContact({ nome: '', telefone: '', relacao: 'Familiar' });
  };

  const handleRemoveContact = (id) => {
    persistContacts(contacts.filter((c) => c.id !== id));
  };

  const mapsLink = `https://www.google.com/maps?q=${coords.lat},${coords.lng}`;
  const trailObj = trails.find((t) => t._id === selectedTrail);
  const whatsappText = encodeURIComponent(
    `ALERTA SOS (Trilhas Brasil) - Tipo: ${incidentType}. Trilha: ${trailObj?.nome || 'Brasil'}. Localização GPS: ${coords.lat}, ${coords.lng} (${mapsLink}). ${message ? `Obs: ${message}` : ''}`
  );

  const handleCopyCoords = async () => {
    try {
      await navigator.clipboard.writeText(`${coords.lat}, ${coords.lng} — ${mapsLink}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleTriggerSOS = async () => {
    setSending(true);
    try {
      const payload = {
        trilha_id: selectedTrail,
        trilha_nome: trailObj?.nome || 'Trilha no Brasil',
        tipo: incidentType,
        mensagem: message || `Acionamento SOS: ${incidentType}`,
        localizacao: { type: 'Point', coordinates: [Number(coords.lng), Number(coords.lat)] }
      };
      await emergencyAPI.createSOS(payload);
      setMessage('');
      await loadData();
    } finally {
      setSending(false);
    }
  };

  const handleResolve = async (id) => {
    await emergencyAPI.resolve(id, 'Situação resolvida pelo usuário');
    await loadData();
  };

  const handleCancel = async (id) => {
    await emergencyAPI.cancel(id);
    await loadData();
  };

  const activeAlert = emergencies.find((e) => e.status === 'ativo');

  return (
    <div className="emergency-page page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title sos-heading">
            <AlertTriangle size={30} /> Sistema de Emergência SOS
          </h1>
          <p className="page-subtitle">
            Compartilhe sua posição GPS exata, acione contatos de confiança e acesse telefones de resgate em todo o Brasil
          </p>
        </div>

        {activeAlert && (
          <div className="active-sos-banner card">
            <div className="active-sos-info">
              <span className="sos-pulse-dot"></span>
              <div>
                <strong>SOS ATIVO — {activeAlert.tipo}</strong>
                <p>
                  Trilha: {activeAlert.trilha_nome || activeAlert.trilha_id} • GPS:{' '}
                  {activeAlert.localizacao?.coordinates?.[1]}, {activeAlert.localizacao?.coordinates?.[0]}
                </p>
              </div>
            </div>
            <div className="active-sos-actions">
              <button type="button" className="btn btn-primary btn-sm" onClick={() => handleResolve(activeAlert._id)}>
                <CheckCircle2 size={15} /> Estou Seguro (Resolver)
              </button>
              <button type="button" className="btn btn-outline-dark btn-sm" onClick={() => handleCancel(activeAlert._id)}>
                <XCircle size={15} /> Cancelar Alerta
              </button>
            </div>
          </div>
        )}

        <div className="emergency-grid">
          <div className="emergency-main">
            <div className="card gps-card">
              <div className="card-head-row">
                <h2>
                  <MapPin size={20} /> Sua Localização Atual
                </h2>
                <button type="button" className="btn btn-outline btn-sm" onClick={detectGPS}>
                  Atualizar GPS
                </button>
              </div>

              <div className="coords-box">
                <div>
                  <span className="coords-label">Coordenadas ({coords.source})</span>
                  <div className="coords-value mono">
                    {coords.lat}, {coords.lng}
                  </div>
                  {coords.accuracy && <small>Precisão estimada: ±{coords.accuracy}m</small>}
                </div>
                <div className="coords-buttons">
                  <button type="button" className="btn btn-secondary btn-sm" onClick={handleCopyCoords}>
                    <Copy size={14} /> {copied ? 'Copiado!' : 'Copiar Local'}
                  </button>
                  <a
                    href={`https://wa.me/?text=${whatsappText}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-whatsapp btn-sm"
                  >
                    <MessageCircle size={15} /> Enviar via WhatsApp
                  </a>
                </div>
              </div>

              <div className="manual-coords-row">
                <div className="form-group">
                  <label className="form-label">Latitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    className="form-input"
                    value={coords.lat}
                    onChange={(e) => setCoords({ ...coords, lat: Number(e.target.value), source: 'manual' })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Longitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    className="form-input"
                    value={coords.lng}
                    onChange={(e) => setCoords({ ...coords, lng: Number(e.target.value), source: 'manual' })}
                  />
                </div>
              </div>
            </div>

            <div className="card sos-trigger-card">
              <h2>Registrar Acionamento SOS</h2>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Trilha / Região</label>
                  <select
                    className="form-select"
                    value={selectedTrail}
                    onChange={(e) => setSelectedTrail(e.target.value)}
                  >
                    {trails.map((t) => (
                      <option key={t._id} value={t._id}>
                        {t.nome} ({t.localizacao?.municipio}/{t.localizacao?.estado || 'GO'})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Tipo de Ocorrência</label>
                  <select
                    className="form-select"
                    value={incidentType}
                    onChange={(e) => setIncidentType(e.target.value)}
                  >
                    {INCIDENT_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Detalhes adicionais (ferimentos, nº de pessoas, bateria)</label>
                <textarea
                  rows="3"
                  className="form-textarea"
                  placeholder="Ex.: Grupo de 2 pessoas próximo ao mirante, torção no tornozelo esquerdo, 40% de bateria..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>

              <button type="button" className="btn-sos-giant" onClick={handleTriggerSOS} disabled={sending}>
                <AlertTriangle size={20} /> {sending ? 'ENVIANDO ALERTA...' : 'DISPARAR ALERTA SOS'}
              </button>
            </div>

            <div className="card">
              <h2>Histórico de Emergências ({emergencies.length})</h2>
              {emergencies.length === 0 ? (
                <p className="muted-text">Nenhum acionamento registrado nesta conta.</p>
              ) : (
                <div className="sos-history-list">
                  {emergencies.map((item) => (
                    <div key={item._id} className="sos-history-item">
                      <div>
                        <strong>{item.tipo}</strong>
                        <span> — {item.trilha_nome || item.trilha_id}</span>
                        <p>{item.mensagem}</p>
                        <small>{new Date(item.createdAt).toLocaleString('pt-BR')}</small>
                      </div>
                      <span
                        className={`badge ${
                          item.status === 'ativo'
                            ? 'badge-danger'
                            : item.status === 'resolvido'
                            ? 'badge-success'
                            : 'badge-warning'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="emergency-sidebar">
            {inmetAlerts.length > 0 && (
              <div className="card" style={{ borderLeft: '4px solid #f59e0b', marginBottom: '1rem' }}>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Radio size={18} style={{ color: '#d97706' }} /> Alertas Oficiais INMET Hoje ({inmetAlerts.length})
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginTop: '0.75rem' }}>
                  {inmetAlerts.map((a) => (
                    <div
                      key={a.id}
                      style={{
                        padding: '0.65rem 0.75rem',
                        borderRadius: 10,
                        background: a.level === 'danger' ? '#fef2f2' : '#fffbeb',
                        border: `1px solid ${a.level === 'danger' ? '#fecaca' : '#fde68a'}`
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, marginBottom: 4 }}>
                        <strong style={{ fontSize: '0.88rem' }}>{a.titulo}</strong>
                        <span className={`badge ${a.level === 'danger' ? 'badge-danger' : 'badge-warning'}`}>
                          {a.severidade}
                        </span>
                      </div>
                      <small style={{ display: 'block', color: '#475569', fontWeight: 600 }}>
                        Estados: {a.ufs.join(', ')}
                      </small>
                    </div>
                  ))}
                </div>
                <Link to="/forum?tab=noticias" className="btn btn-outline btn-sm" style={{ marginTop: '0.75rem' }}>
                  Ver todos os alertas &amp; boletim no Fórum
                </Link>
              </div>
            )}

            <div className="card">
              <h2>
                <Phone size={20} /> Resgate Oficial — Brasil
              </h2>
              <div className="official-contacts">
                {GOIAS_EMERGENCY_CONTACTS.map((c) => (
                  <div key={c.numero} className="official-contact-item">
                    <div>
                      <strong>{c.nome}</strong>
                      <p>{c.descricao}</p>
                    </div>
                    <a href={`tel:${c.numero.replace(/[^0-9]/g, '')}`} className="official-call-badge mono">
                      {c.numero}
                    </a>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <h2>
                <Shield size={20} /> Meus Contatos de Segurança
              </h2>
              <form onSubmit={handleAddContact} className="contact-form">
                <input
                  type="text"
                  className="form-input"
                  placeholder="Nome do contato"
                  value={newContact.nome}
                  onChange={(e) => setNewContact({ ...newContact, nome: e.target.value })}
                  required
                />
                <input
                  type="tel"
                  className="form-input"
                  placeholder="(62) 99999-0000"
                  value={newContact.telefone}
                  onChange={(e) => setNewContact({ ...newContact, telefone: e.target.value })}
                  required
                />
                <select
                  className="form-select"
                  value={newContact.relacao}
                  onChange={(e) => setNewContact({ ...newContact, relacao: e.target.value })}
                >
                  <option value="Familiar">Familiar</option>
                  <option value="Guia Local">Guia Local</option>
                  <option value="Companheiro de trilha">Companheiro de trilha</option>
                </select>
                <button type="submit" className="btn btn-primary btn-sm">
                  <Plus size={15} /> Adicionar Contato
                </button>
              </form>

              <div className="saved-contacts-list">
                {contacts.length === 0 ? (
                  <p className="muted-text">Adicione alguém de confiança antes de entrar na trilha.</p>
                ) : (
                  contacts.map((ct) => (
                    <div key={ct.id} className="saved-contact-row">
                      <div>
                        <strong>{ct.nome}</strong>
                        <span>
                          {ct.relacao} • {ct.telefone}
                        </span>
                      </div>
                      <div className="saved-contact-actions">
                        <a
                          href={`https://wa.me/55${ct.telefone.replace(/\D/g, '')}?text=${whatsappText}`}
                          target="_blank"
                          rel="noreferrer"
                          title="Enviar GPS por WhatsApp"
                          className="btn btn-whatsapp btn-sm"
                        >
                          <MessageCircle size={15} />
                        </a>
                        <button
                          type="button"
                          className="btn-trash"
                          onClick={() => handleRemoveContact(ct.id)}
                          aria-label="Remover contato"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Emergency;
