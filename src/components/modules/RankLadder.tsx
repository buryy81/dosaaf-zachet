import { RANKS } from '../../data/ranks';
import { cx } from '../../lib/cx';
import styles from './RankLadder.module.css';

export function RankLadder({ currentLevel }: { currentLevel: number }) {
  return (
    <div className={styles.scroller}>
      <ol className={styles.ladder}>
        {RANKS.map((rank) => {
          const passed = rank.level <= currentLevel;
          const current = rank.level === currentLevel;
          return (
            <li
              key={rank.level}
              className={cx(styles.step, passed && styles.passed, current && styles.current)}
              aria-current={current ? 'step' : undefined}
            >
              <span className={styles.range}>{rank.max === null ? '95+' : `${rank.min}–${rank.max}`}</span>
              <span className={styles.title}>{rank.title}</span>
              <span className={styles.level}>уровень {rank.level}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
