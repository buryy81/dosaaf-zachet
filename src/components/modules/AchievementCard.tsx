import { Link } from 'react-router-dom';
import type { Achievement } from '../../data/types';
import { iconUrl } from '../../lib/assets';
import { cx } from '../../lib/cx';
import styles from './AchievementCard.module.css';

type Props = {
  achievement: Achievement;
  unlockedAt?: string;
  onOpen?: () => void;
  to?: string;
  size?: 'sm' | 'md';
};

function LockIcon() {
  return (
    <svg className={styles.lock} width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M7 10V8a5 5 0 0110 0v2h1a1 1 0 011 1v8a1 1 0 01-1 1H6a1 1 0 01-1-1v-8a1 1 0 011-1h1zm2 0h6V8a3 3 0 10-6 0v2z"
        fill="currentColor"
      />
    </svg>
  );
}

export function AchievementCard({ achievement, unlockedAt, onOpen, to, size = 'md' }: Props) {
  const unlocked = Boolean(unlockedAt);
  const hidden = achievement.secret && !unlocked;
  const label = hidden
    ? `${achievement.title}: секретное достижение`
    : `${achievement.title}: ${achievement.condition}`;

  const inner = (
    <>
      <span className={styles.stickerWrap}>
        <img
          className={styles.sticker}
          src={iconUrl(achievement.icon, 256)}
          alt=""
          width={256}
          height={256}
          loading="lazy"
        />
        {!unlocked && <LockIcon />}
      </span>
      <span className={styles.title}>{achievement.title}</span>
      {size === 'md' && (
        <span className={styles.condition}>{hidden ? 'Условие скрыто' : achievement.condition}</span>
      )}
      <span className={styles.meta}>
        {hidden ? 'Секретное достижение' : `${unlocked ? 'Получено' : 'Награда'} · +${achievement.points}`}
      </span>
    </>
  );

  const className = cx(styles.card, styles[size], !unlocked && styles.locked);

  if (to) {
    return (
      <Link to={to} className={className} aria-label={label}>
        {inner}
      </Link>
    );
  }

  return (
    <button type="button" className={className} onClick={onOpen} aria-label={label}>
      {inner}
    </button>
  );
}
