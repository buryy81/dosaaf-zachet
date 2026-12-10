import type { HistoryEntry } from '../../data/types';
import { formatDate } from '../../lib/date';
import { formatNumber } from '../../lib/format';
import styles from './HistoryList.module.css';

export function HistoryList({ entries, limit }: { entries: HistoryEntry[]; limit?: number }) {
  const list = limit ? entries.slice(0, limit) : entries;

  if (!list.length) {
    return <p className={styles.empty}>Пока пусто. Начните с задания дня.</p>;
  }

  return (
    <ul className={styles.list}>
      {list.map((entry) => (
        <li className={styles.row} key={entry.id}>
          <div className={styles.main}>
            <span className={styles.title}>{entry.title}</span>
            <span className={styles.meta}>
              {formatDate(entry.date)} · {entry.place}
            </span>
          </div>
          <span className={styles.amount} data-type={entry.type}>
            {entry.type === 'earn' ? '+' : '−'}
            {formatNumber(entry.amount)}
          </span>
        </li>
      ))}
    </ul>
  );
}
