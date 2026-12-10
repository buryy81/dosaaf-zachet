import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Container } from '../components/layout/Container';
import { AchievementCard } from '../components/modules/AchievementCard';
import { AchievementModal } from '../components/modules/AchievementModal';
import { Button, Chip, EmptyState } from '../components/ui/primitives';
import { ACHIEVEMENTS, ACHIEVEMENTS_TOTAL } from '../data/achievements';
import { CATEGORIES } from '../data/categories';
import type { Achievement, CategoryId } from '../data/types';
import { plural } from '../lib/plural';
import { unlockedCount } from '../store/selectors';
import { useApp } from '../store/AppState';
import { usePageMeta } from '../hooks/usePageMeta';
import styles from './Achievements.module.css';

export function Achievements() {
  usePageMeta('Достижения', 'Все 105 достижений ДОСААФ: от категории B до прыжка с парашютом.');
  const { state } = useApp();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [showSecrets, setShowSecrets] = useState(true);
  const [selected, setSelected] = useState<Achievement | null>(null);

  const rawCategory = params.get('category');
  const category: CategoryId | 'all' = CATEGORIES.some((c) => c.id === rawCategory)
    ? (rawCategory as CategoryId)
    : 'all';

  useEffect(() => {
    if (rawCategory && !CATEGORIES.some((item) => item.id === rawCategory)) {
      setParams({}, { replace: true });
    }
  }, [rawCategory, setParams]);

  const count = unlockedCount(state);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ACHIEVEMENTS.filter((a) => {
      if (category !== 'all' && a.category !== category) return false;
      if (!showSecrets && a.secret) return false;
      if (!q) return true;
      const hidden = a.secret && !state.unlocked[a.id];
      const haystack = hidden ? a.title : `${a.title} ${a.condition}`;
      return haystack.toLowerCase().includes(q);
    });
  }, [category, query, showSecrets, state.unlocked]);

  const resetFilters = () => {
    setQuery('');
    setParams({});
  };

  return (
    <div className={styles.page}>
      <Container>
        <header className={styles.head}>
          <h1 className="h1">Достижения</h1>
          <p className={`lead ${styles.lead}`}>
            105 поводов вернуться: за категории, выстрелы, прыжки, собак и даже за кофе на автодроме.
          </p>
          <p className={styles.counter}>
            Открыто <strong>{count}</strong> из {ACHIEVEMENTS_TOTAL}. Осталось{' '}
            {ACHIEVEMENTS_TOTAL - count}{' '}
            {plural(ACHIEVEMENTS_TOTAL - count, 'достижение', 'достижения', 'достижений')}.
          </p>
        </header>

        <div className={styles.toolbar}>
          <input
            className={styles.search}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Найти достижение"
            aria-label="Поиск по достижениям"
          />
          <button
            type="button"
            className={styles.secretToggle}
            aria-pressed={showSecrets}
            onClick={() => setShowSecrets((value) => !value)}
          >
            <span className={styles.check} data-on={showSecrets} aria-hidden="true" />
            Показывать секретные
          </button>
        </div>

        <div className={styles.chips} role="group" aria-label="Категории достижений">
          <Chip active={category === 'all'} onClick={() => setParams({})}>
            Все
          </Chip>
          {CATEGORIES.map((item) => (
            <Chip
              key={item.id}
              active={category === item.id}
              onClick={() => setParams({ category: item.id })}
            >
              {item.short}
            </Chip>
          ))}
        </div>

        {list.length === 0 ? (
          <EmptyState
            title="Ничего не нашлось"
            hint="Попробуйте другое слово или сбросьте фильтры."
            action={
              <Button variant="secondary" onClick={resetFilters}>
                Сбросить фильтры
              </Button>
            }
          />
        ) : (
          <div className={styles.grid}>
            {list.map((achievement) => (
              <AchievementCard
                key={achievement.id}
                achievement={achievement}
                unlockedAt={state.unlocked[achievement.id]}
                onOpen={() => setSelected(achievement)}
              />
            ))}
          </div>
        )}
      </Container>

      {selected && (
        <AchievementModal
          achievement={selected}
          unlockedAt={state.unlocked[selected.id]}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
