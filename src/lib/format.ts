import { plural } from './plural';

export function formatNumber(n: number): string {
  return n.toLocaleString('ru-RU');
}

export function pointsWord(n: number): string {
  return plural(n, 'балл', 'балла', 'баллов');
}

export function formatPoints(n: number): string {
  return `${formatNumber(n)} ${pointsWord(n)}`;
}
