import type { ReactNode } from 'react';
import styles from './Accordion.module.css';

type Item = { id: string; title: string; content: ReactNode };

export function Accordion({ items }: { items: Item[] }) {
  return (
    <div className={styles.list}>
      {items.map((item) => (
        <details className={styles.item} key={item.id}>
          <summary className={styles.summary}>
            <span>{item.title}</span>
            <span className={styles.plus} aria-hidden="true" />
          </summary>
          <div className={styles.content}>{item.content}</div>
        </details>
      ))}
    </div>
  );
}
