import type { Rank } from './types';

export const RANKS: Rank[] = [
  { level: 1, title: 'Рекрут', min: 0, max: 2 },
  { level: 2, title: 'Курсант', min: 3, max: 7 },
  { level: 3, title: 'Штурман', min: 8, max: 14 },
  { level: 4, title: 'Разведчик', min: 15, max: 24 },
  { level: 5, title: 'Профи', min: 25, max: 35 },
  { level: 6, title: 'Ас', min: 36, max: 49 },
  { level: 7, title: 'Гвардеец', min: 50, max: 64 },
  { level: 8, title: 'Командор', min: 65, max: 79 },
  { level: 9, title: 'Флагман', min: 80, max: 94 },
  { level: 10, title: 'Легенда ДОСААФ', min: 95, max: null },
];
