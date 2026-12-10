import { describe, expect, it } from 'vitest';
import { createInitialState } from '../data/initialState';
import { reducer } from './reducer';

const base = createInitialState('2026-12-10');

describe('reducer / баллы', () => {
  it('списывает ровно остаток и открывает «Транжиру»', () => {
    const state = { ...base, points: 1500, unlocked: {} };
    const next = reducer(state, { type: 'SPEND', title: 'Час в тире', place: 'Тир', amount: 1500 });
    expect(next.points).toBe(0);
    expect(next.unlocked.tranzhira).toBeTruthy();
    expect(next.history[0]).toMatchObject({ type: 'spend', amount: 1500 });
  });

  it('не уходит в минус, если баллов не хватает на один', () => {
    const state = { ...base, points: 1499, unlocked: {} };
    const next = reducer(state, { type: 'SPEND', title: 'Час в тире', place: 'Тир', amount: 1500 });
    expect(next).toBe(state);
    expect(next.points).toBe(1499);
  });

  it('визит по QR начисляет баллы и открывает следующее достижение категории', () => {
    const next = reducer(base, {
      type: 'CONFIRM_VISIT',
      category: 'shooting',
      amount: 250,
      place: 'Тир',
    });
    expect(next.points).toBe(base.points + 250);
    expect(Object.keys(next.unlocked).length).toBe(Object.keys(base.unlocked).length + 1);
    expect(next.history[0]).toMatchObject({ type: 'earn', amount: 250 });
  });
});

describe('reducer / квиз', () => {
  it('начисляет 25 баллов за правильный ответ', () => {
    const next = reducer(base, { type: 'ANSWER_QUIZ', correct: true, amount: 25 });
    expect(next.points).toBe(base.points + 25);
    expect(next.quiz.correct).toBe(true);
  });

  it('не начисляет за неправильный ответ', () => {
    const next = reducer(base, { type: 'ANSWER_QUIZ', correct: false, amount: 25 });
    expect(next.points).toBe(base.points);
    expect(next.quiz.correct).toBe(false);
  });

  it('не даёт ответить второй раз за день', () => {
    const once = reducer(base, { type: 'ANSWER_QUIZ', correct: true, amount: 25 });
    const twice = reducer(once, { type: 'ANSWER_QUIZ', correct: true, amount: 25 });
    expect(twice).toBe(once);
  });
});

describe('reducer / сессия и сброс', () => {
  it('открывает достижение при начислении с achievementId', () => {
    const next = reducer(base, {
      type: 'EARN',
      title: 'Курс',
      place: 'Автошкола',
      amount: 100,
      achievementId: 'novoe',
    });
    expect(next.unlocked.novoe).toBeTruthy();
  });

  it('сброс возвращает стартовые баллы и сохраняет пользователя', () => {
    const logged = reducer(base, { type: 'LOGIN', name: 'Иванов Иван', email: 'ivan@example.com' });
    const changed = reducer(logged, { type: 'EARN', title: 'Курс', place: 'Автошкола', amount: 500 });
    const reset = reducer(changed, { type: 'RESET' });
    expect(reset.points).toBe(3450);
    expect(reset.user?.name).toBe('Иванов Иван');
  });
});
