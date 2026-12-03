import React from 'react';
import {
  Binoculars,
  Droplets,
  Footprints,
  MapPin,
  Mountain,
  Trees
} from 'lucide-react';

import { TRANSLATIONS } from '../i18n/translations';

export const CATEGORY_LABELS = {
  '': 'Todas',
  cachoeira: 'Cachoeiras',
  trilha: 'Trilhas',
  parque: 'Parques',
  caverna: 'Cavernas',
  mirante: 'Mirantes'
};

export const DIFFICULTY_LABELS = {
  facil: 'Fácil',
  moderada: 'Moderada',
  dificil: 'Difícil',
  muito_dificil: 'Muito Difícil'
};

export function formatDifficulty(difficulty, lang = 'pt') {
  return TRANSLATIONS[lang]?.difficulty?.[difficulty] || DIFFICULTY_LABELS[difficulty] || 'Moderada';
}

export function formatCategory(category, lang = 'pt') {
  return TRANSLATIONS[lang]?.categories?.[category] || CATEGORY_LABELS[category] || 'Trilha';
}

export function CategoryIcon({ category, size = 16, strokeWidth = 1.9, className = '' }) {
  const props = { size, strokeWidth, className, 'aria-hidden': true };
  switch (category) {
    case 'cachoeira':
      return <Droplets {...props} />;
    case 'trilha':
      return <Footprints {...props} />;
    case 'parque':
      return <Trees {...props} />;
    case 'caverna':
      return <Mountain {...props} />;
    case 'mirante':
      return <Binoculars {...props} />;
    default:
      return <MapPin {...props} />;
  }
}

export default CategoryIcon;
