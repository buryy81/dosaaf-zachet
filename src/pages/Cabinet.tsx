import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Container } from '../components/layout/Container';
import { AchievementCard } from '../components/modules/AchievementCard';
import { AchievementModal } from '../components/modules/AchievementModal';
import { HistoryList } from '../components/modules/HistoryList';
import { QrModal } from '../components/modules/QrModal';
import { QuizCard } from '../components/modules/QuizCard';
import { Badge, Button, Progress } from '../components/ui/primitives';
import { ACHIEVEMENTS } from '../data/achievements';
import { quizForDate } from '../data/quiz';
import type { Achievement, CategoryId } from '../data/types';
import { formatDate, daysUntil, todayISO } from '../lib/date';
import { formatNumber, pointsWord } from '../lib/format';
import { plural } from '../lib/plural';
import { categoryProgress, nextLockedForCategory, rankProgress, unlockedCount } from '../store/selectors';
import { useApp } from '../store/AppState';
import { usePageMeta } from '../hooks/usePageMeta';
import { useToast } from '../store/ToastProvider';
import styles from './Cabinet.module.css';

function useCountUp(value: number): number {
  const [display, setDisplay] = useState(0);
  const previous = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value);
      previous.current = value;
      return;
    }
    const from = previous.current;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / 600);
      const next = Math.round(from + (value - from) * progress);
      setDisplay(next);
      previous.current = next;
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return display;
}

export function Cabinet() {
  usePageMeta('Кабинет', 'Баланс баллов, звание, задание дня и история начислений участника ДОСААФ.');
  const { state, dispatch } = useApp();
  const toast = useToast();
  const [qrOpen, setQrOpen] = useState(false);
  const [unlockedAchievement, setUnlockedAchievement] = useState<Achievement | null>(null);
  const today = todayISO();
  const question = quizForDate(today);
  const balance = useCountUp(state.points);
  const count = unlockedCount(state);
  const progress = rankProgress(count);
  const promoDays = state.promo ? daysUntil(state.promo.expiresAt) : 0;
  const answeredToday = state.quiz.date === today;

  const nextGoals = useMemo(
    () => ACHIEVEMENTS.filter((a) => !a.secret && !state.unlocked[a.id]).slice(0, 3),
    [state.unlocked],
  );

  const answer = (index: number) => {
    const correct = index === question.correct;
    dispatch({ type: 'ANSWER_QUIZ', correct, amount: 25 });
    toast.show(correct ? 'Верно. +25 баллов' : 'Неверно. Правильный ответ подсвечен');
  };

  const confirmVisit = (category: CategoryId, place: string) => {
    const next = nextLockedForCategory(state, category);
    dispatch({ type: 'CONFIRM_VISIT', category, amount: 250, place });
    setQrOpen(false);
    if (next) {
      setUnlockedAchievement(next);
      toast.show('+250 баллов');
    } else {
      toast.show('+250 баллов. Все достижения направления уже собраны');
    }
  };

  return (
    <div className={styles.page}>
      <Container>
        <header className={styles.top}>
          <div className={styles.who}>
            <h1 className="h1">{state.user?.name ?? 'Участник'}</h1>
            <div className={styles.rankRow}>
              <Badge tone="gold">
                Уровень {progress.current.level} · {progress.current.title}
              </Badge>
              <span className={styles.rankNote}>
                {count} из 105 достижений
                {progress.next ? `. Ещё ${progress.toNext} — и «${progress.next.title}»` : ' · максимум'}
              </span>
            </div>
            <Progress value={progress.percent} label="Прогресс до следующего звания" />
          </div>

          <div className={styles.balance}>
            <span className={styles.balanceLabel}>Баланс</span>
            <div className={styles.balanceRow}>
              <strong className={styles.balanceValue}>{formatNumber(balance)}</strong>
              <span className={styles.balanceWord}>{pointsWord(state.points)}</span>
            </div>
            {state.promo && (
              <p className={styles.promo}>
                {state.promo.amount} промо-баллов{' '}
                {promoDays >= 0
                  ? `сгорят ${formatDate(state.promo.expiresAt)} · через ${promoDays} дн.`
                  : 'уже сгорели — начислите новые визитом'}
              </p>
            )}
          </div>
        </header>

        <div className={styles.grid}>
          <div className={styles.main}>
            <QuizCard
              question={question}
              result={answeredToday ? state.quiz.correct : null}
              points={25}
              onAnswer={answer}
            />

            <section className={styles.section}>
              <div className={styles.sectionHead}>
                <h2 className={styles.sectionTitle}>Последние операции</h2>
                <Link to="/profile" className={styles.more}>
                  Профиль
                </Link>
              </div>
              <HistoryList entries={state.history} limit={8} />
            </section>
          </div>

          <aside className={styles.aside}>
            <div className={styles.qrCard}>
              <h2 className={styles.asideTitle}>Начислить баллы</h2>
              <p className={styles.asideText}>
                Покажите QR на кассе или инструктору — визит подтвердится, баллы придут сразу.
              </p>
              <Button full onClick={() => setQrOpen(true)}>
                Показать QR
              </Button>
              <div className={styles.quick}>
                <Link to="/rewards" className={styles.quickLink}>
                  Потратить баллы
                </Link>
                <Link to="/achievements" className={styles.quickLink}>
                  Все достижения
                </Link>
              </div>
            </div>

            <div className={styles.streak}>
              <h2 className={styles.asideTitle}>Серия</h2>
              <div className={styles.dots} aria-hidden="true">
                {Array.from({ length: 7 }, (_, i) => (
                  <span key={i} className={styles.dot} data-on={i < state.streak} />
                ))}
              </div>
              <p className={styles.asideText}>
                {state.streak} {plural(state.streak, 'день', 'дня', 'дней')} подряд. Заходите завтра, чтобы не
                сбросить.
              </p>
            </div>

            <div className={styles.next}>
              <div className={styles.sectionHead}>
                <h2 className={styles.asideTitle}>Ближайшие цели</h2>
                <Link to="/achievements" className={styles.more}>
                  Все 105
                </Link>
              </div>
              <div className={styles.nextGrid}>
                {nextGoals.map((achievement) => {
                  const progressByCategory = categoryProgress(state, achievement.category);
                  return (
                    <div className={styles.goal} key={achievement.id}>
                      <AchievementCard
                        achievement={achievement}
                        to={`/achievements?category=${achievement.category}`}
                        size="sm"
                      />
                      <div className={styles.goalMeta}>
                        <span>
                          {progressByCategory.done} из {progressByCategory.total} в категории
                        </span>
                        <Progress
                          value={(progressByCategory.done / progressByCategory.total) * 100}
                          label={`Открыто ${progressByCategory.done} из ${progressByCategory.total}`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </Container>

      {qrOpen && <QrModal onConfirm={confirmVisit} onClose={() => setQrOpen(false)} />}

      {unlockedAchievement && (
        <AchievementModal
          achievement={unlockedAchievement}
          unlockedAt={todayISO()}
          onClose={() => setUnlockedAchievement(null)}
        />
      )}
    </div>
  );
}
