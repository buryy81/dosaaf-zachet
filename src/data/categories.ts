import type { Category } from './types';

export const CATEGORIES: Category[] = [
  { id: 'driving', title: 'Автошкола и вождение', short: 'Вождение' },
  { id: 'shooting', title: 'Стрельба и тир', short: 'Тир' },
  { id: 'sky', title: 'Небо и парашюты', short: 'Небо' },
  { id: 'sport', title: 'Техника, спорт и экстрим', short: 'Техника' },
  { id: 'medical', title: 'Выживание и тактическая медицина', short: 'Медицина' },
  { id: 'cyno', title: 'Кинология, радиоспорт и моделизм', short: 'Кинология' },
  { id: 'social', title: 'Социальная активность', short: 'Сообщество' },
  { id: 'app', title: 'Приложение и регулярность', short: 'Приложение' },
  { id: 'secret', title: 'Секретные достижения', short: 'Секретные' },
];

export const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
