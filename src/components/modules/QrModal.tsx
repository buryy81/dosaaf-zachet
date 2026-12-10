import { useMemo, useState } from 'react';
import { DIRECTIONS } from '../../data/directions';
import type { CategoryId } from '../../data/types';
import { Button, Chip } from '../ui/primitives';
import { Modal } from '../ui/Modal';
import styles from './QrModal.module.css';

function QrCode({ value }: { value: string }) {
  const size = 25;
  const cells = useMemo(() => {
    let hash = 2166136261;
    const out: boolean[] = [];
    for (let i = 0; i < size * size; i++) {
      hash ^= value.charCodeAt(i % value.length) ^ i;
      hash = Math.imul(hash, 16777619);
      out.push(((hash >>> 3) & 1) === 1);
    }
    return out;
  }, [value]);

  const inFinder = (x: number, y: number) =>
    (x < 7 && y < 7) || (x >= size - 7 && y < 7) || (x < 7 && y >= size - 7);

  const finderDark = (x: number, y: number) => {
    const lx = x % 7;
    const ly = y % 7;
    return lx === 0 || lx === 6 || ly === 0 || ly === 6 || (lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4);
  };

  return (
    <svg className={styles.qr} viewBox={`0 0 ${size + 4} ${size + 4}`} role="img" aria-label="QR-код участника">
      <rect width={size + 4} height={size + 4} fill="#fff" />
      {cells.map((on, index) => {
        const x = index % size;
        const y = Math.floor(index / size);
        const dark = inFinder(x, y) ? finderDark(x, y) : on;
        return dark ? <rect key={index} x={x + 2} y={y + 2} width="1" height="1" fill="currentColor" /> : null;
      })}
    </svg>
  );
}

type Props = {
  onConfirm: (category: CategoryId, place: string) => void;
  onClose: () => void;
};

export function QrModal({ onConfirm, onClose }: Props) {
  const [direction, setDirection] = useState(DIRECTIONS[0]);

  return (
    <Modal
      open
      title="Начисление по QR"
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Отмена
          </Button>
          <Button onClick={() => onConfirm(direction.category, direction.title)}>Подтвердить визит</Button>
        </>
      }
    >
      <div className={styles.body}>
        <div className={styles.qrWrap}>
          <QrCode value={`dosaaf-visit-${direction.id}`} />
        </div>
        <p className={styles.text}>
          Покажите код на кассе или инструктору. Он подтвердит визит, и 250 баллов придут на баланс.
        </p>
        <p className={styles.label}>Куда пришли</p>
        <div className={styles.chips}>
          {DIRECTIONS.map((item) => (
            <Chip key={item.id} active={item.id === direction.id} onClick={() => setDirection(item)}>
              {item.title}
            </Chip>
          ))}
        </div>
        <p className={styles.demo}>Демо: подтверждение визита сразу начислит баллы и откроет достижение.</p>
      </div>
    </Modal>
  );
}
