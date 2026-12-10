import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Container } from '../components/layout/Container';
import { AchievementModal } from '../components/modules/AchievementModal';
import { RewardCard } from '../components/modules/RewardCard';
import { RewardModal } from '../components/modules/RewardModal';
import { Button, Chip, EmptyState } from '../components/ui/primitives';
import { ACHIEVEMENT_BY_ID } from '../data/achievements';
import { REWARDS, REWARD_CATEGORIES } from '../data/rewards';
import type { Achievement, Reward, RewardCategory } from '../data/types';
import { formatNumber, pointsWord } from '../lib/format';
import { todayISO } from '../lib/date';
import { canAfford } from '../store/selectors';
import { useApp } from '../store/AppState';
import { usePageMeta } from '../hooks/usePageMeta';
import { useToast } from '../store/ToastProvider';
import styles from './Rewards.module.css';

export function Rewards() {
  usePageMeta('Награды', 'Каталог наград ДОСААФ: тир, картинг, прыжок, обучение и мерч за баллы.');
  const { state, dispatch } = useApp();
  const toast = useToast();
  const navigate = useNavigate();
  const [category, setCategory] = useState<RewardCategory | 'all'>('all');
  const [affordableFirst, setAffordableFirst] = useState(false);
  const [selected, setSelected] = useState<Reward | null>(null);
  const [unlocked, setUnlocked] = useState<Achievement | null>(null);

  const list = useMemo(() => {
    const filtered = REWARDS.filter((r) => category === 'all' || r.category === category);
    if (!affordableFirst) return filtered;
    return [...filtered].sort((a, b) => Number(canAfford(state, b.cost)) - Number(canAfford(state, a.cost)));
  }, [affordableFirst, category, state]);

  const open = (reward: Reward) => {
    if (!state.user) {
      navigate('/login', { state: { from: '/rewards' } });
      return;
    }
    if (!canAfford(state, reward.cost)) {
      toast.show(`Не хватает ${formatNumber(reward.cost - state.points)} ${pointsWord(reward.cost - state.points)}`);
      return;
    }
    setSelected(reward);
  };

  const confirm = () => {
    if (!selected) return;
    const firstSpend = !state.unlocked.tranzhira;
    dispatch({ type: 'SPEND', title: selected.title, place: 'Награды', amount: selected.cost });
    toast.show(`Списано ${formatNumber(selected.cost)} ${pointsWord(selected.cost)}`);
    setSelected(null);
    if (firstSpend) setUnlocked(ACHIEVEMENT_BY_ID.tranzhira ?? null);
  };

  return (
    <div className={styles.page}>
      <Container>
        <header className={styles.head}>
          <div>
            <h1 className="h1">Награды</h1>
            <p className={`lead ${styles.lead}`}>
              Баллы не сгорают впустую: час в тире, заезд на картинге или скидка на следующую категорию.
            </p>
          </div>
          <div className={styles.balance}>
            {state.user ? (
              <>
                <span className={styles.balanceLabel}>Ваш баланс</span>
                <strong className={styles.balanceValue}>{formatNumber(state.points)}</strong>
                <span className={styles.balanceWord}>{pointsWord(state.points)}</span>
                <Link className={styles.balanceLink} to="/cabinet">
                  В кабинет
                </Link>
              </>
            ) : (
              <>
                <span className={styles.balanceLabel}>Списание доступно участникам</span>
                <Button size="sm" onClick={() => navigate('/login', { state: { from: '/rewards' } })}>
                  Войти
                </Button>
              </>
            )}
          </div>
        </header>

        <div className={styles.toolbar}>
          <div className={styles.chips} role="group" aria-label="Категории наград">
            <Chip active={category === 'all'} onClick={() => setCategory('all')}>
              Все
            </Chip>
            {REWARD_CATEGORIES.map((item) => (
              <Chip key={item.id} active={category === item.id} onClick={() => setCategory(item.id)}>
                {item.title}
              </Chip>
            ))}
          </div>
          <button
            type="button"
            className={styles.sortToggle}
            aria-pressed={affordableFirst}
            onClick={() => setAffordableFirst((value) => !value)}
          >
            <span className={styles.check} data-on={affordableFirst} aria-hidden="true" />
            Сначала доступные
          </button>
        </div>

        {list.length === 0 ? (
          <EmptyState title="В этой категории пока пусто" hint="Выберите другую категорию." />
        ) : (
          <div className={styles.grid}>
            {list.map((reward) => (
              <RewardCard
                key={reward.id}
                reward={reward}
                points={state.points}
                loggedIn={Boolean(state.user)}
                onOpen={() => open(reward)}
              />
            ))}
          </div>
        )}

        <p className={styles.footnote}>
          Стоимость и правила списания примерные. Точные условия и список доступных наград утверждает ваше
          отделение ДОСААФ.
        </p>
      </Container>

      {selected && (
        <RewardModal
          reward={selected}
          points={state.points}
          onConfirm={confirm}
          onClose={() => setSelected(null)}
        />
      )}

      {unlocked && (
        <AchievementModal achievement={unlocked} unlockedAt={todayISO()} onClose={() => setUnlocked(null)} />
      )}
    </div>
  );
}
