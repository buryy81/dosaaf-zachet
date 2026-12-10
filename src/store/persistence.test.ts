import { describe, expect, it } from 'vitest';
import { createInitialState } from '../data/initialState';
import { loadState, saveState, STORAGE_KEY } from './persistence';

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  };
}

describe('persistence', () => {
  it('возвращает стартовое состояние при битом JSON', () => {
    const state = loadState(memoryStorage({ [STORAGE_KEY]: '{не json' }));
    expect(state.points).toBe(3450);
    expect(state.user).toBeNull();
  });

  it('игнорирует состояние другой версии схемы', () => {
    const raw = JSON.stringify({ version: 999, state: { points: 1, unlocked: {} } });
    const state = loadState(memoryStorage({ [STORAGE_KEY]: raw }));
    expect(state.points).toBe(3450);
  });

  it('сохраняет и читает состояние', () => {
    const storage = memoryStorage();
    const state = { ...createInitialState('2026-12-10'), points: 777 };
    saveState(state, storage);
    expect(loadState(storage).points).toBe(777);
  });
});
