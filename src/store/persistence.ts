import type { AppState } from '../data/types';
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

export function loadState(storage: StorageLike | null = defaultStorage()): AppState {
  if (!storage) return createInitialState();
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as { version?: number; state?: AppState };
    if (!parsed || parsed.version !== SCHEMA_VERSION) return createInitialState();
    const state = parsed.state;
    if (!state || typeof state.points !== 'number' || typeof state.unlocked !== 'object') {
      return createInitialState();
    }
    return {
      ...createInitialState(),
      ...state,
      unlocked: state.unlocked ?? {},
      history: Array.isArray(state.history) ? state.history : [],
      quiz: state.quiz ?? { date: '', correct: null },
      interests: Array.isArray(state.interests) ? state.interests : [],
    };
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
