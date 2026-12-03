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
  buildAdaptiveGearList,
  computeSolarWindow,
  computeTrailEffort
} from '../utils/trailSafetyMath';
import './FieldSafetyCard.css';

const FieldSafetyCard = ({ trail, lat, lng, weather, elevationGain }) => {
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

  const gearList = useMemo(
    () => buildAdaptiveGearList(trail, effort.waterLiters),
    [trail, effort.waterLiters]
  );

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

  const completedCount = gearList.filter((i) => checkedIds.includes(i.id)).length;
  const pct = gearList.length > 0 ? Math.round((completedCount / gearList.length) * 100) : 0;

  return (
    <div className="card field-safety-card">
      <div className="fsc-header">
        <div>
          <h2>
            <Backpack size={20} /> Planejamento de Campo, Sol &amp; Mochila
          </h2>
          <p className="fsc-subtitle">
            Cálculo solar real na coordenada ({Number(lat).toFixed(4)}, {Number(lng).toFixed(4)}), ritmo Naismith e hidratação ajustada ao clima de hoje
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
      <div className="fsc-pace-bar" role="group" aria-label="Escolha seu ritmo de caminhada">
        {HIKING_PACES.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`fsc-pace-btn ${paceId === p.id ? 'active' : ''}`}
            onClick={() => setPaceId(p.id)}
          >
            <strong>{p.label}</strong>
            <span>{p.desc}</span>
          </button>
        ))}
      </div>

      {/* Live field telemetry metrics */}
      <div className="fsc-metrics-grid">
        <div className="fsc-metric">
          <Clock size={18} className="fsc-m-icon emerald" />
          <div>
            <strong className="mono">{effort.durationLabel}</strong>
            <span>Tempo estimado (Naismith)</span>
          </div>
        </div>
        <div className="fsc-metric">
          <Droplets size={18} className="fsc-m-icon sky" />
          <div>
            <strong className="mono">{effort.waterLiters.toFixed(1)} L</strong>
            <span>
              Água p/ pessoa{weather?.tempC ? ` (${weather.tempC}°C hoje)` : ''}
              {effort.needsElectrolytes ? ' + isotônico' : ''}
            </span>
          </div>
        </div>
        <div className="fsc-metric">
          <Sunset size={18} className="fsc-m-icon amber" />
          <div>
            <strong className="mono">até {solar.latestSafeStart}</strong>
            <span>Saída limite p/ voltar com luz</span>
          </div>
        </div>
        <div className="fsc-metric">
          <Flame size={18} className="fsc-m-icon coral" />
          <div>
            <strong className="mono">~{effort.kcal} kcal</strong>
            <span>Gasto energético estimado</span>
          </div>
        </div>
      </div>

      {/* Adaptive persistent gear checklist */}
      <div className="fsc-checklist-wrap">
        <div className="fsc-checklist-head">
          <h3>Checklist da Mochila ({completedCount}/{gearList.length})</h3>
          <span className="fsc-progress-label mono">{pct}% pronto</span>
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
                {item.essential && !done && <em className="fsc-ess-tag">Essencial</em>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default FieldSafetyCard;
