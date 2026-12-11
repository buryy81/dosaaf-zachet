import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PHOTOS } from '../../data/photos';
import { PLACES } from '../../data/places';
import { logoUrl } from '../../lib/assets';
import { scrollToId } from '../../lib/scroll';
import { useApp } from '../../store/AppState';
import { useToast } from '../../store/ToastProvider';
import { Modal } from '../ui/Modal';
import { Container } from './Container';
import styles from './layout.module.css';

export function Footer() {
  const { dispatch } = useApp();
  const toast = useToast();
  const navigate = useNavigate();
  const [creditsOpen, setCreditsOpen] = useState(false);

  const goToRules = () => {
    navigate('/');
    scrollToId('faq');
  };

  const reset = () => {
    if (window.confirm('Сбросить прогресс? Баллы и достижения вернутся к стартовым.')) {
      dispatch({ type: 'RESET' });
      toast.show('Прогресс сброшен');
    }
  };

  return (
    <footer className={styles.footer}>
      <Container>
        <div className={styles.footerGrid}>
          <div className={styles.footerBrand}>
            <div className={styles.footerBrandRow}>
              <img src={logoUrl()} alt="" width={40} height={40} />
              <span>
                <strong>ДОСААФ</strong>
                <span className={styles.footerProduct}>Зачёт</span>
              </span>
            </div>
            <p className={styles.footerNote}>
              Демо-проект программы лояльности. Баллы и прогресс хранятся только в вашем браузере, услуги не
              бронируются.
            </p>
          </div>

          <div className={styles.footerCol}>
            <p className={styles.footerTitle}>Разделы</p>
            <Link to="/achievements" className={styles.footerLink}>
              Достижения
            </Link>
            <Link to="/rewards" className={styles.footerLink}>
              Награды
            </Link>
            <Link to="/cabinet" className={styles.footerLink}>
              Кабинет
            </Link>
            <Link to="/profile" className={styles.footerLink}>
              Профиль
            </Link>
          </div>

          <div className={styles.footerCol}>
            <p className={styles.footerTitle}>Программа</p>
            <button type="button" className={styles.footerLink} onClick={goToRules}>
              Правила
            </button>
            <button type="button" className={styles.footerLink} onClick={() => setCreditsOpen(true)}>
              Источники фото
            </button>
            <button type="button" className={styles.footerLink} onClick={reset}>
              Сбросить демо
            </button>
          </div>

          <div className={styles.footerCol}>
            <p className={styles.footerTitle}>Площадки</p>
            {PLACES.map((place) => (
              <a
                key={place.id}
                href={place.url}
                target="_blank"
                rel="noreferrer noopener"
                className={styles.footerLink}
              >
                {place.short}
              </a>
            ))}
          </div>

          <div className={styles.footerCol}>
            <p className={styles.footerTitle}>Связь</p>
            <span className={styles.footerMuted}>Отделение ДОСААФ в вашем городе</span>
            <span className={styles.footerMuted}>1 балл = 1 ₽</span>
          </div>
        </div>
        <div className={styles.footerBottom}>
          <span>© 2026 ДОСААФ России. Учебный проект.</span>
          <span>Сделано на React и Golos Text</span>
        </div>
      </Container>

      <Modal open={creditsOpen} title="Источники фотографий" onClose={() => setCreditsOpen(false)}>
        <p className={styles.creditsIntro}>
          Фотографии взяты с Wikimedia Commons под свободными лицензиями. Авторы указаны рядом с каждой.
        </p>
        <ul className={styles.creditsList}>
          {PHOTOS.map((photo) => (
            <li className={styles.creditsItem} key={photo.id}>
              <a href={photo.sourceUrl} target="_blank" rel="noreferrer">
                {photo.alt}
              </a>
              <span>
                {photo.author} · {photo.license}
              </span>
            </li>
          ))}
        </ul>
      </Modal>
    </footer>
  );
}
