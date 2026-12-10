import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { ACHIEVEMENTS } from './achievements';
import { CATEGORIES } from './categories';
import { RANKS } from './ranks';
import { REWARDS } from './rewards';

describe('данные предметной области', () => {
  it('содержит 105 достижений с уникальными id', () => {
    expect(ACHIEVEMENTS).toHaveLength(105);
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(105);
  });

  it('ссылается только на существующие категории', () => {
    const ids = new Set(CATEGORIES.map((c) => c.id));
    for (const a of ACHIEVEMENTS) expect(ids.has(a.category)).toBe(true);
    expect(CATEGORIES).toHaveLength(9);
  });

  it('имеет файл иконки 256 px для каждого достижения', () => {
    const dir = path.join(process.cwd(), 'public', 'assets', 'icons');
    for (const a of ACHIEVEMENTS) {
      expect(fs.existsSync(path.join(dir, `${a.icon}-256.webp`)), `нет иконки ${a.icon}`).toBe(true);
    }
  });

  it('делит 105 достижений на 10 званий без дыр', () => {
    expect(RANKS).toHaveLength(10);
    for (let i = 1; i < RANKS.length; i++) {
      expect(RANKS[i].min).toBe((RANKS[i - 1].max ?? -1) + 1);
    }
    expect(RANKS[RANKS.length - 1].max).toBeNull();
  });

  it('содержит 12 наград и все ссылки на фото существуют', () => {
    expect(REWARDS).toHaveLength(12);
    for (const r of REWARDS) {
      if (!r.photoId) continue;
      const file = path.join(process.cwd(), 'public', 'assets', 'photos', `${r.photoId}.webp`);
      expect(fs.existsSync(file), `нет фото ${r.photoId}`).toBe(true);
    }
  });
});
