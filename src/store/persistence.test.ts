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

function stored(state: unknown) {
  return JSON.stringify({ version: 1, state });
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

  it('выбрасывает null в истории вместо падения', () => {
    const raw = stored({ points: 123, unlocked: {}, history: [null], quiz: null, interests: [] });
    const state = loadState(memoryStorage({ [STORAGE_KEY]: raw }));
    expect(state.history).toEqual([]);
    expect(state.points).toBe(123);
    expect(state.quiz).toEqual({ date: '', correct: null });
  });

  it('сбрасывает испорченные promo, user и points', () => {
    const raw = stored({ points: 'много', promo: 5, user: 42, unlocked: { bad: 1, good: '2026-01-01' } });
    const state = loadState(memoryStorage({ [STORAGE_KEY]: raw }));
    expect(state.points).toBe(3450);
    expect(state.promo).toBeNull();
    expect(state.user).toBeNull();
    expect(state.unlocked).toEqual({ good: '2026-01-01' });
  });

  it('сохраняет и читает состояние', () => {
    const storage = memoryStorage();
    const state = { ...createInitialState('2026-12-10'), points: 777 };
    saveState(state, storage);
    expect(loadState(storage).points).toBe(777);
  });
});
