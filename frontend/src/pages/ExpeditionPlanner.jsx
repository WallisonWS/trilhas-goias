import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Backpack,
  BedDouble,
  Calendar,
  CheckCircle2,
  CheckSquare,
  Clock,
  Copy,
  Droplets,
  ExternalLink,
  Flame,
  Footprints,
  Globe,
  ListChecks,
  MapPin,
  Megaphone,
  Mountain,
  Plus,
  RotateCcw,
  Sparkles,
  Square,
  Star,
  Timer
} from 'lucide-react';
import { GOIAS_TRAILS } from '../data/goiasTrailsData';
import { GOIAS_STAYS, STAY_TYPE_LABELS, getGoogleMapsStaysSearchUrl } from '../data/goiasStaysData';
import { getStayRating } from '../data/reviewsGenerator';
import { formatDifficulty } from '../components/CategoryIcon';
import PartnerStayModal from '../components/PartnerStayModal';
import './ExpeditionPlanner.css';

const PLANNER_REGIONS = [
  {
    id: 'corumba_piri',
    exploreRegionId: 'corumba',
    label: 'Salto Corumbá & Pirenópolis (GO)',
    stayRegIds: ['corumba', 'pireneus'],
    matchFn: (t) => {
      const m = (t.localizacao?.municipio || '').toLowerCase();
      return m.includes('corumbá') || m.includes('pirenópolis') || m.includes('cocalzinho');
    },
    priorityIds: ['salto-corumba', 'pico-dos-pireneus', 'gruta-e-poco-rico-corumba', 'cachoeira-do-abade', 'cachoeira-das-araras-pirenopolis', 'cachoeira-rasga-saia-corumba']
  },
  {
    id: 'veadeiros',
    exploreRegionId: 'veadeiros',
    label: 'Chapada dos Veadeiros (GO)',
    stayRegIds: ['veadeiros'],
    matchFn: (t) => {
      const r = (t.localizacao?.regiao || '').toLowerCase();
      const m = (t.localizacao?.municipio || '').toLowerCase();
      return r.includes('veadeiros') || m.includes('alto paraíso') || m.includes('cavalcante') || m.includes('colinas');
    },
    priorityIds: ['trilha-dos-saltos', 'vale-da-lua', 'santa-barbara-kalunga', 'cachoeira-dos-couros', 'pico-pouso-alto-1691m', 'cachoeira-do-abismo-sao-jorge']
  },
  {
    id: 'diamantina',
    exploreRegionId: 'diamantina',
    label: 'Chapada Diamantina (BA)',
    stayRegIds: ['diamantina'],
    matchFn: (t) => t.localizacao?.estado === 'BA',
    priorityIds: ['morro-pai-inacio-ba', 'cachoeira-da-fumaca-ba', 'cachoeira-do-mosquito-lencois-ba', 'travessia-vale-do-pati-ba', 'cachoeira-do-buracao-ibicoara-ba', 'poco-encantado-itaete-ba']
  },
  {
    id: 'canastra',
    exploreRegionId: 'canastra',
    label: 'Serra da Canastra, Ibitipoca & Capitólio (MG)',
    stayRegIds: ['canastra'],
    matchFn: (t) => t.localizacao?.estado === 'MG',
    priorityIds: ['cachoeira-casca-danta-mg', 'janela-do-ceu-ibitipoca-mg', 'canions-capitolio-trilha-sol-mg', 'cachoeira-do-tabuleiro-mg', 'pedra-redonda-monte-verde-mg', 'serra-do-cipo-cachoeira-grande-mg']
  },
  {
    id: 'rj_serra',
    exploreRegionId: 'rj_serra',
    label: 'Rio, Serra dos Órgãos, Paraty & Mauá (RJ)',
    stayRegIds: ['rj_serra'],
    matchFn: (t) => t.localizacao?.estado === 'RJ',
    priorityIds: ['pedra-da-gavea-rj', 'morro-dois-irmaos-vidigal-rj', 'cachoeira-escorrega-visconde-maua-rj', 'travessia-petropolis-teresopolis-rj', 'trilha-lopes-mendes-ilha-grande-rj', 'trilha-caixa-daco-trindade-paraty-rj']
  },
  {
    id: 'mantiqueira',
    exploreRegionId: 'mantiqueira',
    label: 'Mantiqueira, Brotas, Ilhabela & Caparaó (SP / ES)',
    stayRegIds: ['mantiqueira', 'rj_serra'],
    matchFn: (t) => ['SP', 'ES'].includes(t.localizacao?.estado),
    priorityIds: ['pico-da-bandeira-caparao-es-mg', 'pedra-do-bau-sao-bento-sp', 'cachoeira-da-fumaca-alegre-es', 'cachoeira-do-gato-castelhanos-ilhabela-sp', 'circuito-cachoeiras-brotas-sp', 'trilha-pedra-azul-piscinas-es']
  },
  {
    id: 'sul_canions',
    exploreRegionId: 'sul_canions',
    label: 'Cânions do Sul, Canela & Urubici (RS / SC)',
    stayRegIds: ['sul_canions'],
    matchFn: (t) => ['RS', 'SC'].includes(t.localizacao?.estado),
    priorityIds: ['canion-itaimbezinho-cambara-rs', 'cascata-do-caracol-canela-rs', 'serra-do-rio-do-rastro-canion-ronda-sc', 'canion-fortaleza-pedra-segredo-rs', 'morro-da-igreja-pedra-furada-sc', 'cascata-do-avencal-urubici-sc']
  },
  {
    id: 'iguacu',
    exploreRegionId: 'iguacu',
    label: 'Cataratas do Iguaçu, Prudentópolis & Ilha do Mel (PR)',
    stayRegIds: ['iguacu'],
    matchFn: (t) => t.localizacao?.estado === 'PR',
    priorityIds: ['cataratas-do-iguacu-trilha-pr', 'salto-sao-francisco-196m-prudentopolis-pr', 'ilha-do-mel-farol-encantadas-pr', 'pico-parana-1877m-pr', 'buraco-do-padre-ponta-grossa-pr', 'canion-guartela-tibagi-pr']
  },
  {
    id: 'jalapao',
    exploreRegionId: 'jalapao',
    label: 'Jalapão, Taquaruçu & Lençóis Maranhenses (TO / MA)',
    stayRegIds: ['jalapao'],
    matchFn: (t) => ['TO', 'MA'].includes(t.localizacao?.estado),
    priorityIds: ['jalapao-fervedouros-dunas-to', 'cachoeira-roncadeira-taquarucu-to', 'lencois-maranhenses-travessia-ma', 'chapada-das-mesas-pedra-caida-ma']
  },
  {
    id: 'nordeste',
    exploreRegionId: 'lencois',
    label: 'Nordeste: Noronha, Jeri, Bonito & Xingó (PE/CE/PI/RN/PB/AL/SE)',
    stayRegIds: ['lencois'],
    matchFn: (t) => ['PE', 'CE', 'PI', 'RN', 'PB', 'AL', 'SE'].includes(t.localizacao?.estado),
    priorityIds: ['trilha-baia-sancho-atalaia-pe', 'pedra-furada-jericoacoara-ce', 'cachoeira-veu-da-noiva-bonito-pe', 'canion-do-xingo-talhado-se', 'parque-nacional-sete-cidades-pi', 'trilha-visgueiro-piscinas-maragogi-al']
  },
  {
    id: 'pantanal',
    exploreRegionId: 'pantanal',
    label: 'Bonito, Nobres & Chapada dos Guimarães (MS / MT)',
    stayRegIds: ['pantanal'],
    matchFn: (t) => ['MS', 'MT'].includes(t.localizacao?.estado),
    priorityIds: ['gruta-lago-azul-bonito-ms', 'lagoa-das-araras-aquario-nobres-mt', 'boca-da-onca-bodoquena-ms', 'veu-de-noiva-chapada-guimaraes-mt', 'estrada-parque-pantanal-corumba-ms']
  },
  {
    id: 'amazonia',
    exploreRegionId: 'amazonia',
    label: 'Amazônia, Tepequém & Monte Roraima (AM / RR / PA)',
    stayRegIds: ['amazonia'],
    matchFn: (t) => ['AM', 'RR', 'PA', 'AP', 'AC', 'RO'].includes(t.localizacao?.estado),
    priorityIds: ['monte-roraima-tepui-rr', 'serra-do-tepequem-cachoeira-paiva-rr', 'cachoeira-iracema-presidente-figueiredo-am', 'parque-nacional-anavilhanas-am', 'alter-do-chao-morro-piraoca-pa', 'pico-da-neblina-am']
  },
  {
    id: 'itiquira',
    exploreRegionId: 'itiquira',
    label: 'Formosa, Itiquira & Terra Ronca (GO)',
    stayRegIds: ['itiquira', 'terraronca'],
    matchFn: (t) => {
      const m = (t.localizacao?.municipio || '').toLowerCase();
      return m.includes('formosa') || m.includes('são domingos') || m.includes('mambaí');
    },
    priorityIds: ['salto-do-itiquira', 'gruta-terra-ronca-i-ii', 'mambai-cachoeira-funil', 'buraco-das-araras-formosa']
  }
];

const CHECKLIST_PRESETS = {
  cachoeira: [
    'Mochila leve 15–20L com capa de chuva',
    '2L de água + isotônico ou água de coco',
    'Tênis/bota com solado aderente (pedras molhadas)',
    'Roupa de banho + toalha de secagem rápida',
    'Protetor solar biodegradável & repelente',
    'Saco estanque para celular e documentos',
    'Arquivo .GPX baixado offline + power bank',
    'Lanche energético (castanhas, frutas, barras)'
  ],
  pico: [
    'Mochila de ataque 25L + 3L de água',
    'Bota de trekking amaciada + meias de poliamida',
    'Lanterna de cabeça (headlamp) + pilhas extras',
    'Corta-vento leve (vento forte nos cumes >1.300m)',
    'Chapéu/boné + óculos UV + protetor labial',
    'Kit primeiros socorros + manta térmica',
    'Apito de emergência + contato SOS configurado',
    'Mapa offline / GPX carregado no celular'
  ],
  caverna: [
    'Lanterna principal potente + lanterna reserva',
    'Bota ou tênis fechado que possa molhar (nunca chinelo)',
    'Calça comprida leve resistente a atrito',
    'Capacete / guia credenciado agendado',
    '2L de água + lanche vedado em saco estanque',
    'Troca de roupa seca para deixar no carro/pousada',
    'Repelente e saco para recolher 100% do lixo'
  ]
};

const STORAGE_KEY = 'tg_packing_checklist';

const ExpeditionPlanner = () => {
  const [regionId, setRegionId] = useState('corumba_piri');
  const [days, setDays] = useState(3);
  const [pace, setPace] = useState('equilibrado');
  const [copiedPlan, setCopiedPlan] = useState(false);
  const [partnerModalOpen, setPartnerModalOpen] = useState(false);

  // Naismith Calculator State
  const [calcTrailId, setCalcTrailId] = useState('salto-corumba');
  const [calcFitness, setCalcFitness] = useState('moderado');
  const [calcTemp, setCalcTemp] = useState('quente');

  // Packing Checklist State (persisted in localStorage)
  const [checklistPreset, setChecklistPreset] = useState('cachoeira');
  const [checklist, setChecklist] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch {
      // fallback to default
    }
    return CHECKLIST_PRESETS.cachoeira.map((label, idx) => ({ id: `init-${idx}`, label, done: false }));
  });
  const [newItemText, setNewItemText] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(checklist));
    } catch {
      // ignore storage errors
    }
  }, [checklist]);

  const activeRegion = useMemo(
    () => PLANNER_REGIONS.find((r) => r.id === regionId) || PLANNER_REGIONS[0],
    [regionId]
  );

  // Build Day-by-Day Itinerary from Real Trails
  const itinerary = useMemo(() => {
    const pool = GOIAS_TRAILS.filter((t) => activeRegion.matchFn(t));
    const maxDiffMap = {
      leve: ['facil', 'moderada'],
      equilibrado: ['facil', 'moderada', 'dificil'],
      intenso: ['facil', 'moderada', 'dificil', 'muito_dificil']
    };
    const allowedDiff = maxDiffMap[pace] || maxDiffMap.equilibrado;
    const filtered = pool.filter((t) => allowedDiff.includes(t.dificuldade));
    const usable = filtered.length >= days ? filtered : pool;

    // Sort priority curated highlights first
    const sorted = [...usable].sort((a, b) => {
      const ia = activeRegion.priorityIds.indexOf(a._id);
      const ib = activeRegion.priorityIds.indexOf(b._id);
      const scoreA = ia === -1 ? 99 : ia;
      const scoreB = ib === -1 ? 99 : ib;
      if (scoreA !== scoreB) return scoreA - scoreB;
      return (b.foto_verificada ? 1 : 0) - (a.foto_verificada ? 1 : 0);
    });

    const perDay = pace === 'intenso' ? 2 : 1;
    const result = [];
    for (let d = 0; d < days; d++) {
      const trailsForDay = [];
      for (let k = 0; k < perDay; k++) {
        const pick = sorted[(d * perDay + k) % Math.max(sorted.length, 1)];
        if (pick && !trailsForDay.some((x) => x._id === pick._id)) {
          trailsForDay.push(pick);
        }
      }
      result.push({ day: d + 1, trails: trailsForDay });
    }
    return result;
  }, [activeRegion, days, pace]);

  const regionStays = useMemo(
    () => GOIAS_STAYS.filter((s) => activeRegion.stayRegIds.includes(s.regiaoId)),
    [activeRegion]
  );

  const totalPlanKm = useMemo(
    () => itinerary.reduce((sum, d) => sum + d.trails.reduce((s2, t) => s2 + Number(t.extensao_km || 0), 0), 0),
    [itinerary]
  );

  const handleCopyItinerary = async () => {
    const lines = [
      `Roteiro Trilhas Brasil — ${activeRegion.label} (${days} ${days === 1 ? 'dia' : 'dias'})`,
      `Distância total estimada: ${totalPlanKm.toFixed(1)} km`,
      '',
      ...itinerary.map(
        (d) =>
          `Dia ${d.day}: ` +
          d.trails.map((t) => `${t.nome} (${t.localizacao.municipio} • ${t.extensao_km} km)`).join(' + ')
      ),
      '',
      regionStays[0] ? `Sugestão de Hospedagem: ${regionStays[0].nome} (${regionStays[0].distanciaAprox})` : '',
      'Planejado em: https://wallisonws.github.io/trilhas-goias/'
    ].filter(Boolean);

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedPlan(true);
      setTimeout(() => setCopiedPlan(false), 2600);
    } catch {
      // ignore clipboard errors
    }
  };

  // Naismith Calculator Output
  const calcTrail = useMemo(
    () => GOIAS_TRAILS.find((t) => t._id === calcTrailId) || GOIAS_TRAILS[0],
    [calcTrailId]
  );

  const calcResult = useMemo(() => {
    const km = Number(calcTrail?.extensao_km || 5);
    const gain = Number(calcTrail?.desnivel_metros || 120);
    const speedKmh = calcFitness === 'tranquilo' ? 3.2 : calcFitness === 'rapido' ? 5.0 : 4.1;
    const tempMult = calcTemp === 'seca' ? 1.15 : calcTemp === 'quente' ? 1.07 : 1.0;

    // Naismith rule: distance / speed + elevation_gain / 600m per hour
    const hours = (km / speedKmh + gain / 600) * tempMult;
    const hInt = Math.floor(hours);
    const mInt = Math.round((hours - hInt) * 60);

    const waterPerHour = calcTemp === 'seca' ? 0.72 : calcTemp === 'quente' ? 0.58 : 0.45;
    const waterLiters = Math.max(1.0, Number((hours * waterPerHour).toFixed(1)));
    const kcal = Math.round(km * 62 + gain * 0.65);
    const bestStart = hours > 5 ? '06:30' : calcTemp === 'seca' ? '07:00' : '08:00';

    return {
      timeLabel: `${hInt}h ${mInt.toString().padStart(2, '0')}min`,
      waterLiters,
      kcal,
      bestStart
    };
  }, [calcTrail, calcFitness, calcTemp]);

  const applyPreset = (key) => {
    setChecklistPreset(key);
    setChecklist(
      (CHECKLIST_PRESETS[key] || CHECKLIST_PRESETS.cachoeira).map((label, idx) => ({
        id: `${key}-${idx}-${Date.now()}`,
        label,
        done: false
      }))
    );
  };

  const toggleItem = (id) => {
    setChecklist((prev) => prev.map((it) => (it.id === id ? { ...it, done: !it.done } : it)));
  };

  const addCustomItem = (e) => {
    e.preventDefault();
    const trimmed = newItemText.trim();
    if (!trimmed) return;
    setChecklist((prev) => [...prev, { id: `custom-${Date.now()}`, label: trimmed, done: false }]);
    setNewItemText('');
  };

  const doneCount = checklist.filter((i) => i.done).length;
  const pctDone = checklist.length > 0 ? Math.round((doneCount / checklist.length) * 100) : 0;

  return (
    <div className="planner-page page">
      <div className="container">
        <div className="page-header planner-header">
          <span className="planner-eyebrow">
            <Sparkles size={13} /> Ferramenta Trilhas Brasil • {GOIAS_TRAILS.length} Trilhas nos 27 Estados
          </span>
          <h1 className="page-title">
            <Backpack size={30} /> Planejador de Expedição &amp; Roteiros
          </h1>
          <p className="page-subtitle">
            Monte seu roteiro multi-dia pelo Brasil com hospedagens perto de cada cachoeira, calcule tempo e água pela regra de Naismith e organize sua mochila
          </p>
        </div>

        {/* 1. Multi-Day Itinerary Generator */}
        <section className="card planner-section">
          <div className="planner-section-head">
            <div>
              <h2>
                <Calendar size={20} /> Gerador de Roteiro Multi-Dia no Brasil
              </h2>
              <p>Escolha o destino, quantos dias vai viajar e o ritmo do seu grupo</p>
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleCopyItinerary}>
              {copiedPlan ? <CheckCircle2 size={15} /> : <Copy size={15} />}
              <span>{copiedPlan ? 'Roteiro Copiado!' : 'Copiar p/ WhatsApp'}</span>
            </button>
          </div>

          <div className="planner-controls-grid">
            <div className="form-group">
              <label className="form-label">Destino no Brasil</label>
              <select className="form-select" value={regionId} onChange={(e) => setRegionId(e.target.value)}>
                {PLANNER_REGIONS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Duração da Viagem</label>
              <div className="planner-pill-group">
                {[1, 2, 3, 5].map((d) => (
                  <button
                    key={d}
                    type="button"
                    className={`planner-pill ${days === d ? 'active' : ''}`}
                    onClick={() => setDays(d)}
                  >
                    {d} {d === 1 ? 'dia' : 'dias'}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Ritmo do Grupo</label>
              <div className="planner-pill-group">
                {[
                  { id: 'leve', label: 'Família' },
                  { id: 'equilibrado', label: 'Equilibrado' },
                  { id: 'intenso', label: 'Intenso' }
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`planner-pill ${pace === p.id ? 'active' : ''}`}
                    onClick={() => setPace(p.id)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="itinerary-summary-bar">
            <span>
              <Footprints size={15} /> Total estimado: <strong className="mono">{totalPlanKm.toFixed(1)} km</strong>
            </span>
            <span>
              <MapPin size={15} /> {activeRegion.label}
            </span>
            <Link
              to={`/explorar?regiao=${activeRegion.exploreRegionId || 'todos'}`}
              className="itinerary-3d-link"
            >
              <Globe size={14} /> Ver região no Google Earth 3D
            </Link>
          </div>

          <div className="itinerary-days-grid">
            {itinerary.map((dayObj) => (
              <div key={dayObj.day} className="itinerary-day-card">
                <div className="day-badge mono">DIA {dayObj.day}</div>
                {dayObj.trails.map((trail) => (
                  <Link key={trail._id} to={`/trilhas/${trail._id}`} className="itinerary-trail-row">
                    <img
                      src={trail.fotos?.[0] || trail.foto_satelite}
                      alt={trail.nome}
                      className="itinerary-trail-thumb"
                      loading="lazy"
                    />
                    <div className="itinerary-trail-meta">
                      <strong>{trail.nome}</strong>
                      <span>
                        <MapPin size={12} /> {trail.localizacao.municipio}, {trail.localizacao.estado || 'GO'}
                      </span>
                      <div className="itinerary-mini-stats">
                        <span>
                          <Star size={11} style={{ color: '#f59e0b', fill: '#f59e0b', verticalAlign: 'middle' }} />{' '}
                          {Number(trail.estatisticas?.media_avaliacoes || 4.8).toFixed(1)} ({trail.estatisticas?.total_avaliacoes || 48})
                        </span>
                        <span>• {trail.extensao_km} km</span>
                        <span>• {trail.tempo_estimado_horas}h</span>
                        <span>• {formatDifficulty(trail.dificuldade)}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ))}
          </div>

          {/* Suggested Stays for the Chosen Itinerary */}
          <div className="planner-stays-box">
            <div className="planner-stays-head">
              <h3>
                <BedDouble size={18} /> Onde se Hospedar neste Roteiro ({activeRegion.label})
              </h3>
              <button
                type="button"
                className="btn btn-outline btn-sm planner-partner-btn"
                onClick={() => setPartnerModalOpen(true)}
              >
                <Megaphone size={14} /> Anunciar Pousada Aqui
              </button>
            </div>
            <div className="planner-stays-grid">
              {regionStays.slice(0, 3).map((stay) => {
                const sRate = getStayRating(stay);
                return (
                  <div key={stay.id} className="planner-stay-card">
                    <div className="planner-stay-top">
                      <span className="stay-mini-type">{STAY_TYPE_LABELS[stay.tipo] || stay.tipo}</span>
                      <span className="mono stay-mini-price">
                        ★ {sRate.rating.toFixed(1)} ({sRate.count}) • {stay.faixaPreco}
                      </span>
                    </div>
                    <strong>{stay.nome}</strong>
                    <small>{stay.distanciaAprox}</small>
                    <a
                      href={getGoogleMapsStaysSearchUrl(stay.googleMapsQuery)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="planner-stay-link"
                    >
                      <ExternalLink size={13} /> Ver avaliações no Google Maps
                    </a>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bottom 2-Column Interactive Tools */}
        <div className="planner-two-col">
          {/* 2. Naismith Trail Time & Cerrado Hydration Calculator */}
          <section className="card planner-section">
            <h2>
              <Timer size={20} /> Calculadora de Trilha &amp; Hidratação
            </h2>
            <p className="planner-sub">Regra de Naismith adaptada para o relevo e clima das trilhas brasileiras</p>

            <div className="form-group">
              <label className="form-label">Escolha a Trilha ou Cachoeira ({GOIAS_TRAILS.length} no Brasil)</label>
              <select
                className="form-select"
                value={calcTrailId}
                onChange={(e) => setCalcTrailId(e.target.value)}
              >
                {GOIAS_TRAILS.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.nome} — {t.localizacao.municipio}/{t.localizacao.estado || 'GO'} ({t.extensao_km} km)
                  </option>
                ))}
              </select>
            </div>

            <div className="calc-options-row">
              <div className="form-group">
                <label className="form-label">Seu Ritmo</label>
                <select className="form-select" value={calcFitness} onChange={(e) => setCalcFitness(e.target.value)}>
                  <option value="tranquilo">Tranquilo / Fotos (3.2 km/h)</option>
                  <option value="moderado">Moderado (4.1 km/h)</option>
                  <option value="rapido">Rápido / Treino (5.0 km/h)</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Clima / Época</label>
                <select className="form-select" value={calcTemp} onChange={(e) => setCalcTemp(e.target.value)}>
                  <option value="ameno">Ameno / Serra (~20°C)</option>
                  <option value="quente">Sol / Quente (~29°C)</option>
                  <option value="seca">Calor Forte / Seca (&gt;33°C)</option>
                </select>
              </div>
            </div>

            <div className="calc-kpi-grid">
              <div className="calc-kpi">
                <Clock size={18} />
                <strong className="mono">{calcResult.timeLabel}</strong>
                <span>Tempo estimado</span>
              </div>
              <div className="calc-kpi water">
                <Droplets size={18} />
                <strong className="mono">{calcResult.waterLiters} L</strong>
                <span>Água recomendada</span>
              </div>
              <div className="calc-kpi fire">
                <Flame size={18} />
                <strong className="mono">{calcResult.kcal} kcal</strong>
                <span>Gasto energético</span>
              </div>
              <div className="calc-kpi">
                <Mountain size={18} />
                <strong className="mono">{calcResult.bestStart}</strong>
                <span>Saída sugerida</span>
              </div>
            </div>

            {calcTrail && (
              <Link to={`/trilhas/${calcTrail._id}`} className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
                Abrir Guia Completo de {calcTrail.nome}
              </Link>
            )}
          </section>

          {/* 3. Persistent Smart Backpack Checklist */}
          <section className="card planner-section">
            <div className="checklist-head">
              <div>
                <h2>
                  <ListChecks size={20} /> Checklist da Mochila
                </h2>
                <p className="planner-sub">Salvo automaticamente no seu navegador/celular</p>
              </div>
              <span className="checklist-pct mono">{pctDone}%</span>
            </div>

            <div className="checklist-progress-bar">
              <div className="checklist-progress-fill" style={{ width: `${pctDone}%` }} />
            </div>

            <div className="planner-pill-group" style={{ marginBottom: '0.85rem' }}>
              {[
                { id: 'cachoeira', label: 'Cachoeira' },
                { id: 'pico', label: 'Pico / Travessia' },
                { id: 'caverna', label: 'Caverna' }
              ].map((pr) => (
                <button
                  key={pr.id}
                  type="button"
                  className={`planner-pill ${checklistPreset === pr.id ? 'active' : ''}`}
                  onClick={() => applyPreset(pr.id)}
                >
                  {pr.label}
                </button>
              ))}
              <button
                type="button"
                className="planner-pill"
                onClick={() => setChecklist((prev) => prev.map((it) => ({ ...it, done: false })))}
                title="Desmarcar todos"
              >
                <RotateCcw size={13} /> Limpar
              </button>
            </div>

            <div className="checklist-items">
              {checklist.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`checklist-row ${item.done ? 'done' : ''}`}
                  onClick={() => toggleItem(item.id)}
                >
                  {item.done ? <CheckSquare size={17} /> : <Square size={17} />}
                  <span>{item.label}</span>
                </button>
              ))}
            </div>

            <form onSubmit={addCustomItem} className="checklist-add-form">
              <input
                type="text"
                className="form-input"
                placeholder="Adicionar item (ex.: GoPro, barraca, bastão)..."
                value={newItemText}
                onChange={(e) => setNewItemText(e.target.value)}
              />
              <button type="submit" className="btn btn-primary btn-sm">
                <Plus size={16} />
              </button>
            </form>
          </section>
        </div>
      </div>

      <PartnerStayModal
        isOpen={partnerModalOpen}
        onClose={() => setPartnerModalOpen(false)}
        defaultTrailName={activeRegion.label}
        defaultCity={regionStays[0]?.municipio || 'Corumbá de Goiás'}
      />
    </div>
  );
};

export default ExpeditionPlanner;
