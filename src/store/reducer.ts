import type { Action, AppState, CategoryId, HistoryEntry } from '../data/types';
import { initialState } from '../data/initialState';
import { todayISO } from '../lib/date';
import { nextLockedForCategory } from './selectors';

function entry(
  state: AppState,
  type: HistoryEntry['type'],
  title: string,
  place: string,
  amount: number,
): HistoryEntry {
  return {
    id: `${type}-${state.history.length}-${title}`,
    date: todayISO(),
    title,
    place,
    amount,
    type,
  };
}

function withUnlock(state: AppState, achievementId: string | undefined): Record<string, string> {
  if (!achievementId || state.unlocked[achievementId]) return state.unlocked;
  return { ...state.unlocked, [achievementId]: todayISO() };
}

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'LOGIN':
      return {
        ...state,
        user: {
          name: action.name,
          email: action.email,
          birthday: state.user?.birthday ?? '',
        },
      };

    case 'LOGOUT':
      return { ...state, user: null };

    case 'EARN':
      return {
        ...state,
        points: state.points + action.amount,
        unlocked: withUnlock(state, action.achievementId),
        history: [entry(state, 'earn', action.title, action.place, action.amount), ...state.history],
      };

    case 'SPEND': {
      if (action.amount <= 0 || action.amount > state.points) return state;
      const unlocked = state.unlocked.tranzhira
        ? state.unlocked
        : { ...state.unlocked, tranzhira: todayISO() };
      return {
        ...state,
        points: state.points - action.amount,
        unlocked,
        history: [entry(state, 'spend', action.title, action.place, action.amount), ...state.history],
      };
    }

    case 'CONFIRM_VISIT': {
      const next = nextLockedForCategory(state, action.category as CategoryId);
      return {
        ...state,
        points: state.points + action.amount,
        unlocked: withUnlock(state, next?.id),
        history: [entry(state, 'earn', 'Визит по QR-коду', action.place, action.amount), ...state.history],
      };
    }

    case 'ANSWER_QUIZ': {
      const today = todayISO();
      if (state.quiz.date === today) return state;
      const gained = action.correct ? action.amount : 0;
      return {
        ...state,
        points: state.points + gained,
        quiz: { date: today, correct: action.correct },
        history: action.correct
          ? [entry(state, 'earn', 'Задание дня: квиз', 'Приложение', action.amount), ...state.history]
          : state.history,
      };
    }

    case 'SET_INTERESTS':
      return { ...state, interests: action.interests };

    case 'SET_BIRTHDAY':
      if (!state.user) return state;
      return { ...state, user: { ...state.user, birthday: action.birthday } };

    case 'RESET':
      return { ...initialState, user: state.user };

    default:
      return state;
  }
}
