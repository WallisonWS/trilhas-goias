import React, { useEffect, useState } from 'react';
import { BadgeCheck, BedDouble, CheckCircle2, MapPin, Megaphone, Send, X } from 'lucide-react';
import './PartnerStayModal.css';

const STORAGE_KEY = 'tg_partner_stay_leads';

const PartnerStayModal = ({ isOpen, onClose, defaultTrailName = '', defaultCity = '' }) => {
  const [form, setForm] = useState({
    nomeNegocio: '',
    tipo: 'Pousada',
    municipio: defaultCity || 'Corumbá de Goiás',
    cachoeiraProxima: defaultTrailName || 'Salto Corumbá',
    whatsapp: '',
    instagram: '',
    descricao: ''
  });
  const [submitted, setSubmitted] = useState(false);

  // Sync trail/city defaults whenever modal opens for a different waterfall
  useEffect(() => {
    if (isOpen) {
      setSubmitted(false);
      setForm((prev) => ({
        ...prev,
        municipio: defaultCity || prev.municipio || 'Corumbá de Goiás',
        cachoeiraProxima: defaultTrailName || prev.cachoeiraProxima || 'Salto Corumbá'
      }));
    }
  }, [isOpen, defaultTrailName, defaultCity]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.nomeNegocio.trim()) return;
    try {
      const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      existing.unshift({ ...form, createdAt: new Date().toISOString() });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(existing.slice(0, 20)));
    } catch {
      // ignore storage errors
    }
    setSubmitted(true);
  };

  return (
    <div className="partner-modal-backdrop" onClick={onClose}>
      <div className="partner-modal-card" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="partner-modal-close" onClick={onClose} aria-label="Fechar">
          <X size={18} />
        </button>

        {submitted ? (
          <div className="partner-modal-success">
            <CheckCircle2 size={46} className="partner-success-icon" />
            <h3>Solicitação Registrada!</h3>
            <p>
              <strong>{form.nomeNegocio}</strong> ({form.municipio}) foi salvo como pré-cadastro de parceiro próximo a{' '}
              <strong>{form.cachoeiraProxima}</strong>.
            </p>
            <p className="partner-success-sub">
              Destaque sua pousada, chalé ou camping diretamente na ficha das cachoeiras e no Google Earth 3D para receber reservas diretas sem comissão.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setSubmitted(false);
                onClose();
              }}
            >
              Voltar para as Trilhas
            </button>
          </div>
        ) : (
          <>
            <div className="partner-modal-head">
              <span className="partner-pill">
                <Megaphone size={13} /> Parceiros Trilhas Brasil
              </span>
              <h3>Destaque sua Hospedagem perto desta Cachoeira</h3>
              <p>
                Atraia trilheiros e turistas de todo o Brasil exibindo sua pousada, chalé, hotel fazenda ou camping com selo verificado e link direto para seu WhatsApp/reservas.
              </p>
            </div>

            <div className="partner-benefits-row">
              <span>
                <BadgeCheck size={14} /> Selo Parceiro Verificado
              </span>
              <span>
                <MapPin size={14} /> Pin no Mapa 3D &amp; Ficha da Cachoeira
              </span>
              <span>
                <BedDouble size={14} /> Reserva Direta (0% Comissão)
              </span>
            </div>

            <form onSubmit={handleSubmit} className="partner-modal-form">
              <div className="partner-form-grid">
                <div className="form-group">
                  <label className="form-label">Nome da Pousada / Camping *</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    placeholder="Ex.: Pousada Recanto do Salto"
                    value={form.nomeNegocio}
                    onChange={(e) => setForm({ ...form, nomeNegocio: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Tipo</label>
                  <select
                    className="form-select"
                    value={form.tipo}
                    onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                  >
                    <option value="Pousada">Pousada</option>
                    <option value="Camping">Eco-Camping</option>
                    <option value="Chalé">Chalés &amp; Cabanas</option>
                    <option value="Hotel Fazenda">Hotel Fazenda</option>
                    <option value="Eco-Lodge">Eco-Lodge</option>
                    <option value="Guia / Agência">Guia / Agência Local</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Cidade / Estado (UF)</label>
                  <input
                    type="text"
                    className="form-input"
                    value={form.municipio}
                    onChange={(e) => setForm({ ...form, municipio: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Cachoeira / Trilha Próxima</label>
                  <input
                    type="text"
                    className="form-input"
                    value={form.cachoeiraProxima}
                    onChange={(e) => setForm({ ...form, cachoeiraProxima: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">WhatsApp de Reservas *</label>
                  <input
                    type="tel"
                    className="form-input"
                    required
                    placeholder="(62) 99999-0000"
                    value={form.whatsapp}
                    onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Instagram ou Site</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="@suapousada"
                    value={form.instagram}
                    onChange={(e) => setForm({ ...form, instagram: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Diferenciais (café da manhã, trilha interna, piscina, pet friendly)</label>
                <textarea
                  className="form-textarea"
                  rows={2}
                  placeholder="Conte o que torna sua hospedagem especial para quem visita a cachoeira..."
                  value={form.descricao}
                  onChange={(e) => setForm({ ...form, descricao: e.target.value })}
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                <Send size={15} /> Solicitar Destaque como Parceiro
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default PartnerStayModal;
