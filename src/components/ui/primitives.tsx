import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cx } from '../../lib/cx';
import styles from './primitives.module.css';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

type ButtonProps = {
  variant?: Variant;
  size?: Size;
  full?: boolean;
} & ButtonHTMLAttributes<HTMLButtonElement>;

export function buttonClass(variant: Variant = 'primary', size: Size = 'md', full = false): string {
  return cx(styles.btn, styles[variant], styles[size], full && styles.full);
}

export function Button({ variant = 'primary', size = 'md', full = false, className, ...rest }: ButtonProps) {
  return <button className={cx(buttonClass(variant, size, full), className)} {...rest} />;
}

type ButtonLinkProps = {
  to: string;
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  full?: boolean;
  className?: string;
};

export function ButtonLink({ to, children, variant = 'primary', size = 'md', full = false, className }: ButtonLinkProps) {
  return (
    <Link to={to} className={cx(buttonClass(variant, size, full), className)}>
      {children}
    </Link>
  );
}

export function Chip({
  active = false,
  children,
  ...rest
}: { active?: boolean; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className={cx(styles.chip, active && styles.chipActive)} aria-pressed={active} {...rest}>
      {children}
    </button>
  );
}

export function Card({ children, className, as = 'div' }: { children: ReactNode; className?: string; as?: 'div' | 'article' | 'section' }) {
  const Tag = as;
  return <Tag className={cx(styles.card, className)}>{children}</Tag>;
}

export function Stat({ value, label }: { value: ReactNode; label: string }) {
  return (
    <div className={styles.stat}>
      <div className={cx(styles.statValue, 'num')}>{value}</div>
      <div className={styles.statLabel}>{label}</div>
    </div>
  );
}

export function Progress({ value, label }: { value: number; label?: string }) {
  const safe = Math.max(0, Math.min(100, value));
  return (
    <div
      className={styles.progress}
      role="progressbar"
      aria-valuenow={safe}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div className={styles.progressBar} style={{ width: `${safe}%` }} />
    </div>
  );
}

export function Badge({ tone = 'muted', children }: { tone?: 'red' | 'gold' | 'ok' | 'muted'; children: ReactNode }) {
  return <span className={cx(styles.badge, styles['badge_' + tone])}>{children}</span>;
}

export function EmptyState({ title, hint, action }: { title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className={styles.empty}>
      <p className={styles.emptyTitle}>{title}</p>
      {hint && <p className={styles.emptyHint}>{hint}</p>}
      {action && <div className={styles.emptyAction}>{action}</div>}
    </div>
  );
}

type FieldProps = {
  label: string;
  error?: string;
  hint?: string;
} & React.InputHTMLAttributes<HTMLInputElement>;

export function Field({ label, error, hint, id, ...rest }: FieldProps) {
  const inputId = id ?? `f-${label.replace(/\s+/g, '-')}`;
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={inputId}>
        {label}
      </label>
      <input
        id={inputId}
        className={cx(styles.input, error && styles.inputError)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${inputId}-err` : hint ? `${inputId}-hint` : undefined}
        {...rest}
      />
      {hint && !error && (
        <p className={styles.hint} id={`${inputId}-hint`}>
          {hint}
        </p>
      )}
      {error && (
        <p className={styles.error} id={`${inputId}-err`}>
          {error}
        </p>
      )}
    </div>
  );
}
