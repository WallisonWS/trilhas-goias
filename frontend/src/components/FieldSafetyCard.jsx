import React, { useEffect, useMemo, useState } from 'react';
import {
  Backpack,
  CheckSquare,
  Clock,
  Droplets,
  Flame,
  Square,
  Sunrise,
  Sunset
} from 'lucide-react';
import {
  HIKING_PACES,
  computeSolarWindow,
  computeTrailEffort
} from '../utils/trailSafetyMath';
import { useLanguage } from '../context/LanguageContext';
import './FieldSafetyCard.css';

const FieldSafetyCard = ({ trail, lat, lng, weather, elevationGain }) => {
  const { t } = useLanguage();
  const [paceId, setPaceId] = useState('moderado');
  const storageKey = `tb_gear_${trail?._id || 'default'}`;

  const [checkedIds, setCheckedIds] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
      setCheckedIds(Array.isArray(saved) ? saved : []);
    } catch {
      setCheckedIds([]);
    }
  }, [storageKey]);

  const effort = useMemo(
    () =>
      computeTrailEffort({
        distanceKm: trail?.extensao_km || 5,
        elevationGainM: elevationGain || trail?.desnivel_metros || 150,
        paceId,
        tempC: weather?.tempC ?? 25
      }),
    [trail, elevationGain, paceId, weather]
  );

  const solar = useMemo(
    () => computeSolarWindow(lat, lng, effort.totalHours),
    [lat, lng, effort.totalHours]
  );

  const gearList = useMemo(() => {
    const cat = trail?.categoria || 'trilha';
    const diff = trail?.dificuldade || 'moderada';
    const signal = trail?.seguranca?.nivel_sinal || 'fraco';
    const km = Number(trail?.extensao_km || 5);
    const items = [
      {
        id: 'water',
        label: t('fieldSafety.gear.water', {
          liters: effort.waterLiters.toFixed(1),
          iso: km >= 8 ? t('fieldSafety.gear.isoText') : ''
        }),
        essential: true
      },
      { id: 'boots', label: cat === 'cachoeira' ? t('fieldSafety.gear.bootsWater') : t('fieldSafety.gear.bootsTrail'), essential: true },
      { id: 'sun', label: t('fieldSafety.gear.sun'), essential: true },
      { id: 'gpx', label: signal === 'sem_sinal' ? t('fieldSafety.gear.gpxOffline') : t('fieldSafety.gear.gpxNormal'), essential: true },
      { id: 'snack', label: km >= 8 ? t('fieldSafety.gear.snackLong') : t('fieldSafety.gear.snackShort'), essential: false },
      { id: 'firstaid', label: t('fieldSafety.gear.firstaid'), essential: true }
    ];
    if (cat === 'cachoeira') items.push({ id: 'drybag', label: t('fieldSafety.gear.drybag'), essential: false });
    if (cat === 'caverna' || km >= 10 || diff === 'dificil' || diff === 'muito_dificil') {
      items.push({ id: 'headlamp', label: t('fieldSafety.gear.headlamp'), essential: true });
    }
    if (cat === 'mirante' || Number(trail?.desnivel_metros || 0) >= 300) {
      items.push({ id: 'windbreaker', label: t('fieldSafety.gear.windbreaker'), essential: false });
    }
    return items;
  }, [trail, effort.waterLiters, t]);

  const toggleGear = (itemId) => {
    setCheckedIds((prev) => {
      const next = prev.includes(itemId) ? prev.filter((x) => x !== itemId) : [...prev, itemId];
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const paceLabelMap = {
    familia: { label: t('fieldSafety.paceFamilia'), desc: t('fieldSafety.paceFamiliaDesc') },
    moderado: { label: t('fieldSafety.paceModerado'), desc: t('fieldSafety.paceModeradoDesc') },
    rapido: { label: t('fieldSafety.paceRapido'), desc: t('fieldSafety.paceRapidoDesc') }
  };

  const completedCount = gearList.filter((i) => checkedIds.includes(i.id)).length;
  const pct = gearList.length > 0 ? Math.round((completedCount / gearList.length) * 100) : 0;

  return (
    <div className="card field-safety-card">
      <div className="fsc-header">
        <div>
          <h2>
            <Backpack size={20} /> {t('fieldSafety.title')}
          </h2>
          <p className="fsc-subtitle">
            {t('fieldSafety.subtitle', { lat: Number(lat).toFixed(4), lng: Number(lng).toFixed(4) })}
          </p>
        </div>
        <div className="fsc-solar-pill">
          <Sunrise size={14} /> <span>{solar.sunrise}</span>
          <span className="fsc-dot">•</span>
          <Sunset size={14} /> <span>{solar.sunset}</span>
          <small>({solar.tzLabel})</small>
        </div>
      </div>

      {/* Pace selector */}
      <div className="fsc-pace-bar" role="group" aria-label={t('fieldSafety.title')}>
        {HIKING_PACES.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`fsc-pace-btn ${paceId === p.id ? 'active' : ''}`}
            onClick={() => setPaceId(p.id)}
          >
            <strong>{paceLabelMap[p.id]?.label || p.label}</strong>
            <span>{paceLabelMap[p.id]?.desc || p.desc}</span>
          </button>
        ))}
      </div>

      {/* Live field telemetry metrics */}
      <div className="fsc-metrics-grid">
        <div className="fsc-metric">
          <Clock size={18} className="fsc-m-icon emerald" />
          <div>
            <strong className="mono">{effort.durationLabel}</strong>
            <span>{t('fieldSafety.estTime')}</span>
          </div>
        </div>
        <div className="fsc-metric">
          <Droplets size={18} className="fsc-m-icon sky" />
          <div>
            <strong className="mono">{effort.waterLiters.toFixed(1)} L</strong>
            <span>
              {t('fieldSafety.waterPerPerson')}
              {weather?.tempC ? ` (${weather.tempC}°C ${t('fieldSafety.today')})` : ''}
              {effort.needsElectrolytes ? ` ${t('fieldSafety.electrolytes')}` : ''}
            </span>
          </div>
        </div>
        <div className="fsc-metric">
          <Sunset size={18} className="fsc-m-icon amber" />
          <div>
            <strong className="mono">
              {t('fieldSafety.latestStartPrefix')} {solar.latestSafeStart}
            </strong>
            <span>{t('fieldSafety.latestStartLabel')}</span>
          </div>
        </div>
        <div className="fsc-metric">
          <Flame size={18} className="fsc-m-icon coral" />
          <div>
            <strong className="mono">~{effort.kcal} kcal</strong>
            <span>{t('fieldSafety.kcalLabel')}</span>
          </div>
        </div>
      </div>

      {/* Adaptive persistent gear checklist */}
      <div className="fsc-checklist-wrap">
        <div className="fsc-checklist-head">
          <h3>
            {t('fieldSafety.checklistTitle')} ({completedCount}/{gearList.length})
          </h3>
          <span className="fsc-progress-label mono">
            {pct}% {t('fieldSafety.ready')}
          </span>
        </div>
        <div className="fsc-progress-track">
          <div className="fsc-progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="fsc-checklist-grid">
          {gearList.map((item) => {
            const done = checkedIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                className={`fsc-check-item ${done ? 'checked' : ''}`}
                onClick={() => toggleGear(item.id)}
              >
                {done ? <CheckSquare size={17} className="fsc-chk-on" /> : <Square size={17} className="fsc-chk-off" />}
                <span>{item.label}</span>
                {item.essential && !done && <em className="fsc-ess-tag">{t('fieldSafety.essential')}</em>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default FieldSafetyCard;
