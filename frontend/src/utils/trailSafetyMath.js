// Practical Field Safety Math for Brazilian Hikers:
// 1. Accurate NOAA Solar Sunrise / Sunset at any latitude/longitude in Brazil (100% offline-capable)
// 2. Naismith's Rule hiking duration by pace + temperature-aware hydration & caloric expenditure
// 3. Adaptive trail gear checklist by biome, category, and difficulty

function deg2rad(d) {
  return (d * Math.PI) / 180;
}

function rad2deg(r) {
  return (r * 180) / Math.PI;
}

function pad2(n) {
  return String(Math.floor(n)).padStart(2, '0');
}

function minutesToHHMM(totalMinutes) {
  const wrapped = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${pad2(h)}:${pad2(m)}`;
}

/**
 * Estimate Brazil UTC offset from longitude:
 * Fernando de Noronha (-32.4): UTC-2
 * Most of Brazil (GO, SP, RJ, MG, BA, PR, RS, SC, NE, PA, TO, AP, DF): UTC-3
 * MT, MS, AM, RO, RR: UTC-4
 * Acre / extreme western AM (< -67.5): UTC-5
 */
export function getBrazilUtcOffset(lng) {
  if (lng > -34.0) return -2;
  if (lng < -67.5) return -5;
  if (lng < -55.2) return -4;
  return -3;
}

/**
 * Compute real local sunrise, sunset, daylight duration, and recommended latest trail start
 * using the NOAA solar equation for a given coordinate and date.
 */
export function computeSolarWindow(lat, lng, durationHours = 3, date = new Date()) {
  const safeLat = Number.isFinite(lat) ? lat : -15.8697;
  const safeLng = Number.isFinite(lng) ? lng : -48.7798;
  const tzOffset = getBrazilUtcOffset(safeLng);

  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((date - startOfYear) / 86400000);
  const gamma = ((2 * Math.PI) / 365) * (dayOfYear - 1);

  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));

  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  const latRad = deg2rad(safeLat);
  const zenith = deg2rad(90.833);
  const cosHa = Math.cos(zenith) / (Math.cos(latRad) * Math.cos(decl)) - Math.tan(latRad) * Math.tan(decl);
  const clampedCos = Math.max(-0.99, Math.min(0.99, cosHa));
  const haDeg = rad2deg(Math.acos(clampedCos));

  const solarNoonMin = 720 - 4 * safeLng - eqTime + tzOffset * 60;
  const sunriseMin = solarNoonMin - haDeg * 4;
  const sunsetMin = solarNoonMin + haDeg * 4;
  const daylightHours = ((sunsetMin - sunriseMin) / 60).toFixed(1);

  // Recommend finishing at least 45 minutes before sunset for safe return in natural light
  const safeDurationMin = Math.min(Number(durationHours || 2.5), 9) * 60;
  const latestStartMin = Math.max(sunriseMin + 15, sunsetMin - safeDurationMin - 45);

  return {
    sunrise: minutesToHHMM(sunriseMin),
    sunset: minutesToHHMM(sunsetMin),
    daylightHours,
    latestSafeStart: minutesToHHMM(latestStartMin),
    tzLabel: `UTC${tzOffset}`
  };
}

export const HIKING_PACES = [
  { id: 'familia', label: 'Família / Calmo', kmPerHour: 2.8, elevPerHour: 350, desc: 'Paradas para banho e fotos' },
  { id: 'moderado', label: 'Ritmo Moderado', kmPerHour: 4.0, elevPerHour: 550, desc: 'Passo constante de trilha' },
  { id: 'rapido', label: 'Avançado / Rápido', kmPerHour: 5.5, elevPerHour: 780, desc: 'Treino ou trail leve' }
];

/**
 * Naismith's Rule adapted for Brazilian trails + temperature-adjusted hydration and energy estimate.
 */
export function computeTrailEffort({ distanceKm = 5, elevationGainM = 150, paceId = 'moderado', tempC = 25 }) {
  const pace = HIKING_PACES.find((p) => p.id === paceId) || HIKING_PACES[1];
  const dist = Math.max(0.5, Number(distanceKm) || 3);
  const gain = Math.max(0, Number(elevationGainM) || 0);
  const temp = Number.isFinite(Number(tempC)) ? Number(tempC) : 25;

  const totalHours = dist / pace.kmPerHour + gain / pace.elevPerHour;
  const wholeH = Math.floor(totalHours);
  const mins = Math.round((totalHours - wholeH) * 60);
  const durationLabel = wholeH > 0 ? `${wholeH}h${mins > 0 ? ` ${pad2(mins)}min` : ''}` : `${Math.max(20, mins)} min`;

  // Base 0.45 L/hour + heat adjustment above 24°C
  const heatFactor = temp >= 31 ? 1.4 : temp >= 27 ? 1.2 : temp <= 16 ? 0.85 : 1.0;
  const waterLiters = Math.max(0.8, Math.min(6.0, Number((totalHours * 0.52 * heatFactor).toFixed(1))));

  // Caloric expenditure (~55 kcal/km + ~0.85 kcal/m elevation gain)
  const kcal = Math.round(dist * 58 + gain * 0.85);

  return {
    totalHours,
    durationLabel,
    waterLiters,
    kcal,
    needsElectrolytes: totalHours >= 2.8 || temp >= 28
  };
}

/**
 * Build adaptive, practical backpack checklist tailored to the specific trail.
 */
export function buildAdaptiveGearList(trail, waterLiters = 2.0) {
  const cat = trail?.categoria || 'trilha';
  const diff = trail?.dificuldade || 'moderada';
  const signal = trail?.seguranca?.nivel_sinal || 'fraco';
  const km = Number(trail?.extensao_km || 5);

  const items = [
    { id: 'water', label: `Água potável (mín. ${waterLiters.toFixed(1)} L)${km >= 8 ? ' + isotônico' : ''}`, essential: true },
    { id: 'boots', label: cat === 'cachoeira' ? 'Tênis ou bota com solado aderente (pedra molhada)' : 'Bota ou tênis de trilha já amaciado', essential: true },
    { id: 'sun', label: 'Protetor solar, boné e repelente biodegradável', essential: true },
    { id: 'gpx', label: signal === 'sem_sinal' ? 'Arquivo .GPX offline salvo no celular + bateria extra' : 'Mapa/GPX salvo no celular + bateria carregada', essential: true },
    { id: 'snack', label: km >= 8 ? 'Lanche reforçado (frutas, castanhas, sanduíche)' : 'Lanche leve e saco para recolher todo o lixo', essential: false },
    { id: 'firstaid', label: 'Mini kit primeiros socorros + documento com foto', essential: true }
  ];

  if (cat === 'cachoeira') {
    items.push({ id: 'drybag', label: 'Saco estanque para celular, roupa de banho e toalha leve', essential: false });
  }
  if (cat === 'caverna' || km >= 10 || diff === 'dificil' || diff === 'muito_dificil') {
    items.push({ id: 'headlamp', label: 'Lanterna de cabeça (headlamp) com pilha reserva', essential: true });
  }
  if (cat === 'mirante' || Number(trail?.desnivel_metros || 0) >= 300) {
    items.push({ id: 'windbreaker', label: 'Corta-vento / anorak leve para o vento no cume', essential: false });
  }

  return items;
}
