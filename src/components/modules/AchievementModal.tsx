import type { Achievement } from '../../data/types';
import { CATEGORY_BY_ID } from '../../data/categories';
import { iconUrl } from '../../lib/assets';
import { formatDate } from '../../lib/date';
import { Badge } from '../ui/primitives';
import { Modal } from '../ui/Modal';
import styles from './AchievementModal.module.css';

type Props = {
  achievement: Achievement;
  unlockedAt?: string;
  onClose: () => void;
};

export function AchievementModal({ achievement, unlockedAt, onClose }: Props) {
  const unlocked = Boolean(unlockedAt);
  const hidden = achievement.secret && !unlocked;
  const category = CATEGORY_BY_ID[achievement.category];

  return (
    <Modal open title={hidden ? 'Секретное достижение' : achievement.title} onClose={onClose}>
      <div className={styles.body}>
        <img
          className={styles.sticker}
          src={iconUrl(achievement.icon, 448)}
          alt={hidden ? '' : achievement.title}
          width={448}
          height={448}
        />
        <div className={styles.info}>
          <div className={styles.badges}>
            <Badge tone="muted">{category.title}</Badge>
            <Badge tone={unlocked ? 'ok' : 'gold'}>{unlocked ? 'Получено' : `+${achievement.points} баллов`}</Badge>
          </div>
          <p className={styles.condition}>
            {hidden ? 'Условие скрыто. Такие достижения открываются неожиданно — обычно когда вы просто пришли.' : achievement.condition}
          </p>
          {unlocked && unlockedAt && <p className={styles.date}>Получено {formatDate(unlockedAt)}</p>}
          {!unlocked && !hidden && (
            <p className={styles.hint}>Выполните условие — инструктор подтвердит его по QR-коду.</p>
          )}
        </div>
      </div>
    </Modal>
  );
}
