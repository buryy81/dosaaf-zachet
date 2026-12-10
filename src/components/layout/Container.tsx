import type { ReactNode } from 'react';
import { cx } from '../../lib/cx';
import styles from './layout.module.css';

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx(styles.container, className)}>{children}</div>;
}

export function Section({
  id,
  title,
  lead,
  children,
  className,
  tone = 'default',
}: {
  id?: string;
  title?: ReactNode;
  lead?: ReactNode;
  children: ReactNode;
  className?: string;
  tone?: 'default' | 'surface';
}) {
  return (
    <section id={id} className={cx(styles.section, tone === 'surface' && styles.sectionSurface, className)}>
      <Container>
        {(title || lead) && (
          <div className={styles.sectionHead}>
            {title && <h2 className={cx(styles.sectionTitle, 'h2')}>{title}</h2>}
            {lead && <p className={cx(styles.sectionLead, 'lead')}>{lead}</p>}
          </div>
        )}
        {children}
      </Container>
    </section>
  );
}
