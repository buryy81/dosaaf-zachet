import type { Reward } from '../../data/types';
import { PHOTO_BY_ID } from '../../data/photos';
import { photoUrl } from '../../lib/assets';
import { formatNumber, missingPointsWord, pointsWord } from '../../lib/format';
import { Badge, Button } from '../ui/primitives';
import styles from './RewardCard.module.css';

type Props = {
  reward: Reward;
  points: number;
  loggedIn: boolean;
  onOpen: () => void;
};

export function RewardCard({ reward, points, loggedIn, onOpen }: Props) {
  const photo = reward.photoId ? PHOTO_BY_ID[reward.photoId] : null;
  const enough = points >= reward.cost;
  const missing = reward.cost - points;

  return (
    <article className={styles.card}>
      {photo ? (
        <img
          className={styles.photo}
          src={photoUrl(photo.src)}
          alt={photo.alt}
          width={800}
          height={600}
          loading="lazy"
        />
      ) : (
        <div className={styles.merch} aria-hidden="true">
          <svg viewBox="0 0 32 32" width="56" height="56">
            <path
              d="M16 3l3.1 8.7 9.2.3-7.3 5.6 2.6 8.8L16 20.9l-7.6 5.5 2.6-8.8L3.7 12l9.2-.3z"
              fill="currentColor"
            />
          </svg>
          <span>{reward.title}</span>
        </div>
      )}

      <div className={styles.body}>
        <div className={styles.badges}>
          <Badge tone={reward.maxPercent === 100 ? 'red' : 'muted'}>
            {reward.maxPercent === 100 ? 'до 100% баллами' : 'до 30% от стоимости'}
          </Badge>
        </div>
        <h3 className={styles.title}>{reward.title}</h3>
        <p className={styles.text}>{reward.description}</p>
        <div className={styles.footer}>
          <span className={styles.price}>
            {formatNumber(reward.cost)} {pointsWord(reward.cost)}
          </span>
          {!loggedIn ? (
            <Button variant="secondary" size="sm" onClick={onOpen}>
              Войти
            </Button>
          ) : enough ? (
            <Button size="sm" onClick={onOpen}>
              Списать
            </Button>
          ) : (
            <Button size="sm" disabled className={styles.missingBtn}>
              Не хватает {formatNumber(missing)} {missingPointsWord(missing)}
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
