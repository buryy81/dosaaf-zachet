import type { Reward } from '../../data/types';
import { formatNumber, formatPoints } from '../../lib/format';
import { Button } from '../ui/primitives';
import { Modal } from '../ui/Modal';
import styles from './RewardModal.module.css';

type Props = {
  reward: Reward;
  points: number;
  onConfirm: () => void;
  onClose: () => void;
};

export function RewardModal({ reward, points, onConfirm, onClose }: Props) {
  const after = points - reward.cost;
  return (
    <Modal
      open
      title="Списать баллы?"
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Отмена
          </Button>
          <Button onClick={onConfirm}>Списать {formatNumber(reward.cost)}</Button>
        </>
      }
    >
      <div className={styles.body}>
        <p className={styles.title}>{reward.title}</p>
        <p className={styles.text}>{reward.description}</p>
        <dl className={styles.rows}>
          <div>
            <dt>Стоимость</dt>
            <dd>{formatPoints(reward.cost)}</dd>
          </div>
          <div>
            <dt>Сейчас на балансе</dt>
            <dd>{formatPoints(points)}</dd>
          </div>
          <div>
            <dt>Останется</dt>
            <dd>{formatPoints(after)}</dd>
          </div>
        </dl>
        <p className={styles.note}>
          Баллы списываются сразу. Награду выдаёт отделение ДОСААФ по вашему имени и e-mail.
        </p>
      </div>
    </Modal>
  );
}
