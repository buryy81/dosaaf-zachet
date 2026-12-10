import type { AppState, HistoryEntry, User } from '../data/types';
import { createInitialState } from '../data/initialState';

export const STORAGE_KEY = 'dosaaf_demo_v1';
export const SCHEMA_VERSION = 1;

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function defaultStorage(): StorageLike | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isUser(value: unknown): value is User {
  return (
    isRecord(value) &&
    typeof value.name === 'string' &&
    typeof value.email === 'string' &&
    (value.birthday === undefined || typeof value.birthday === 'string')
  );
}

function isHistoryEntry(value: unknown): value is HistoryEntry {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.date === 'string' &&
    typeof value.title === 'string' &&
    typeof value.place === 'string' &&
    typeof value.amount === 'number' &&
    Number.isFinite(value.amount) &&
    (value.type === 'earn' || value.type === 'spend')
  );
}

function isPromo(value: unknown): value is { amount: number; expiresAt: string } {
  return (
    isRecord(value) &&
    typeof value.amount === 'number' &&
    Number.isFinite(value.amount) &&
    typeof value.expiresAt === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(value.expiresAt)
  );
}

function isQuiz(value: unknown): value is { date: string; correct: boolean | null } {
  return (
    isRecord(value) &&
    typeof value.date === 'string' &&
    (value.correct === null || typeof value.correct === 'boolean')
  );
}

function sanitize(state: AppState): AppState {
  const base = createInitialState();

  const unlockedSource = isRecord(state.unlocked) ? state.unlocked : {};
  const unlocked = Object.fromEntries(
    Object.entries(unlockedSource).filter(
      ([key, value]) => typeof key === 'string' && typeof value === 'string',
    ),
  );

  const history = Array.isArray(state.history) ? state.history.filter(isHistoryEntry) : [];

  return {
    ...base,
    user: isUser(state.user) ? state.user : null,
    points: typeof state.points === 'number' && Number.isFinite(state.points) ? Math.max(0, state.points) : base.points,
    promo: isPromo(state.promo) ? state.promo : null,
    streak: typeof state.streak === 'number' && Number.isFinite(state.streak) ? state.streak : base.streak,
    unlocked,
    history,
    quiz: isQuiz(state.quiz) ? state.quiz : { date: '', correct: null },
    interests: Array.isArray(state.interests)
      ? state.interests.filter((item): item is string => typeof item === 'string')
      : [],
  };
}

export function loadState(storage: StorageLike | null = defaultStorage()): AppState {
  if (!storage) return createInitialState();
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as { version?: number; state?: unknown };
    if (!parsed || parsed.version !== SCHEMA_VERSION || !isRecord(parsed.state)) {
      return createInitialState();
    }
    return sanitize(parsed.state as AppState);
  } catch {
    return createInitialState();
  }
}

export function saveState(state: AppState, storage: StorageLike | null = defaultStorage()): void {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify({ version: SCHEMA_VERSION, state }));
  } catch {
    /* приватный режим или переполненное хранилище — демо продолжает работать в памяти */
  }
}

export function clearState(storage: StorageLike | null = defaultStorage()): void {
  try {
    storage?.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
