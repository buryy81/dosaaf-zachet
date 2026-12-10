import { describe, expect, it } from 'vitest';
import { plural } from './plural';
import { formatPoints } from './format';

describe('plural', () => {
  it('склоняет баллы', () => {
    expect(plural(1, 'балл', 'балла', 'баллов')).toBe('балл');
    expect(plural(2, 'балл', 'балла', 'баллов')).toBe('балла');
    expect(plural(5, 'балл', 'балла', 'баллов')).toBe('баллов');
    expect(plural(11, 'балл', 'балла', 'баллов')).toBe('баллов');
    expect(plural(21, 'балл', 'балла', 'баллов')).toBe('балл');
    expect(plural(104, 'балл', 'балла', 'баллов')).toBe('балла');
  });

  it('форматирует баллы с неразрывным пробелом между разрядами', () => {
    expect(formatPoints(3450)).toBe('3\u00A0450 баллов');
  });
});
