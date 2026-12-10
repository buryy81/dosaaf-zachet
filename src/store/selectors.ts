import type { Achievement, AppState, CategoryId, Rank } from '../data/types';
import { ACHIEVEMENTS } from '../data/achievements';
import { RANKS } from '../data/ranks';

export function unlockedCount(state: AppState): number {
  return Object.keys(state.unlocked).length;
}

export function rankByCount(count: number): Rank {
  const found = RANKS.find((r) => count >= r.min && (r.max === null || count <= r.max));
  return found ?? RANKS[RANKS.length - 1];
}

export function nextRank(count: number): Rank | null {
  const current = rankByCount(count);
  return RANKS.find((r) => r.level === current.level + 1) ?? null;
}

export function rankProgress(count: number): { current: Rank; next: Rank | null; percent: number; toNext: number } {
  const current = rankByCount(count);
  const next = nextRank(count);
  if (!next) return { current, next: null, percent: 100, toNext: 0 };
  const span = next.min - current.min;
  const done = count - current.min;
  return {
    current,
    next,
    percent: Math.max(0, Math.min(100, Math.round((done / span) * 100))),
    toNext: Math.max(0, next.min - count),
  };
}

/** Первое закрытое несекретное достижение категории — его открывает демо-визит. */
export function nextLockedForCategory(state: AppState, category: CategoryId): Achievement | null {
  return ACHIEVEMENTS.find((a) => a.category === category && !a.secret && !state.unlocked[a.id]) ?? null;
}

export function canAfford(state: AppState, cost: number): boolean {
  return state.points >= cost;
}

/** Сколько достижений категории открыто и сколько всего. */
export function categoryProgress(state: AppState, category: CategoryId): { done: number; total: number } {
  const items = ACHIEVEMENTS.filter((a) => a.category === category);
  const done = items.filter((a) => Boolean(state.unlocked[a.id])).length;
  return { done, total: items.length };
}
