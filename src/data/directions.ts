import type { CategoryId } from './types';

export type Direction = {
  id: string;
  title: string;
  text: string;
  category: CategoryId;
  photoId: string;
};

export const DIRECTIONS: Direction[] = [
  {
    id: 'auto',
    title: 'Авто и море',
    text: 'Категории A–E, ГИМС и судоводители, контраварийная подготовка.',
    category: 'driving',
    photoId: 'driving',
  },
  {
    id: 'range',
    title: 'Стрельба и тир',
    text: 'Пневматика, нарезное, лук, IPSC и стендовая стрельба.',
    category: 'shooting',
    photoId: 'shooting',
  },
  {
    id: 'sky',
    title: 'Авиация и парашют',
    text: 'Тандем, самостоятельные прыжки, аэротруба и БПЛА.',
    category: 'sky',
    photoId: 'sky',
  },
  {
    id: 'sport',
    title: 'Техника и спорт',
    text: 'Картинг, мотокросс, ГТО, полоса препятствий.',
    category: 'sport',
    photoId: 'karting',
  },
  {
    id: 'medical',
    title: 'Тактическая медицина',
    text: 'Первая помощь, выживание, ориентирование, НВП.',
    category: 'medical',
    photoId: 'medical',
  },
  {
    id: 'cyno',
    title: 'Кинология и радио',
    text: 'Дрессировка, аджилити, радиоспорт и моделизм.',
    category: 'cyno',
    photoId: 'cyno',
  },
];
