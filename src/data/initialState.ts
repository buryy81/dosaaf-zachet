import type { AppState } from './types';
import { addDays, todayISO } from '../lib/date';

const START_UNLOCKED: Array<[string, number]> = [
  ['shumaher-na-minimalkah', -140],
  ['teoretik-zanuda', -128],
  ['moloko-tozhe-rezultat', -112],
  ['shag-v-bezdnu', -96],
  ['forsazh-dosaaf-drift', -84],
  ['kachok', -70],
  ['podorozhnik-ne-pomozhet', -58],
  ['horoshiy-malchik', -44],
  ['volonter', -30],
  ['bodryachkom', -18],
  ['pervoprohodets', -9],
  ['schastlivchik', -3],
];

const START_HISTORY: Array<[string, string, number, number]> = [
  ['Курс категории B', 'Автошкола, Челябинск', 1800, -6],
  ['Задание дня: билет ПДД', 'Квиз', 25, -6],
  ['Час в тире', 'Тир, Челябинск', 120, -12],
  ['Заезд на картинге', 'Картодром', 75, -19],
  ['Абонемент на кинологию', 'Клуб ДОСААФ', 300, -27],
  ['Соревнования по стрельбе', 'Тир, Челябинск', 500, -34],
  ['Полёт в аэротрубе', 'Аэроклуб', 900, -48],
  ['Задание дня: билет ПДД', 'Квиз', 25, -52],
];

export function createInitialState(today: string = todayISO()): AppState {
  return {
    user: null,
    points: 3450,
    promo: { amount: 50, expiresAt: addDays(today, 6) },
    streak: 5,
    unlocked: Object.fromEntries(START_UNLOCKED.map(([id, offset]) => [id, addDays(today, offset)])),
    history: START_HISTORY.map(([title, place, amount, offset], index) => ({
      id: `start-${index}`,
      date: addDays(today, offset),
      title,
      place,
      amount,
      type: 'earn' as const,
    })),
    quiz: { date: '', correct: null },
    interests: [],
  };
}

export const initialState: AppState = createInitialState();
