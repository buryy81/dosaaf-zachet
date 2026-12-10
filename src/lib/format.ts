import { plural } from './plural';

export function formatNumber(n: number): string {
  return n.toLocaleString('ru-RU');
}

export function pointsWord(n: number): string {
  return plural(n, 'балл', 'балла', 'баллов');
}

/** Родительный падеж для конструкции «не хватает N …». */
export function missingPointsWord(n: number): string {
  const abs = Math.abs(n) % 100;
  return abs % 10 === 1 && abs !== 11 ? 'балла' : 'баллов';
}

export function formatPoints(n: number): string {
  return `${formatNumber(n)} ${pointsWord(n)}`;
}
