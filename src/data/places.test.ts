import { describe, expect, it } from 'vitest';
import { PLACES } from './places';

describe('площадки ДОСААФ', () => {
  it('содержит пять организаций с https-ссылками', () => {
    expect(PLACES).toHaveLength(5);
    for (const place of PLACES) {
      expect(place.url.startsWith('https://')).toBe(true);
      expect(() => new URL(place.url)).not.toThrow();
      expect(place.title.length).toBeGreaterThan(3);
      expect(place.domain.length).toBeGreaterThan(3);
    }
  });

  it('не дублирует id и домены', () => {
    expect(new Set(PLACES.map((p) => p.id)).size).toBe(5);
    expect(new Set(PLACES.map((p) => p.domain)).size).toBe(5);
  });
});
