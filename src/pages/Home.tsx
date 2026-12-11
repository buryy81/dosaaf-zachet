import { useMemo } from 'react';
import { Button, ButtonLink, Stat } from '../components/ui/primitives';
import { Accordion } from '../components/ui/Accordion';
import { Container, Section } from '../components/layout/Container';
import { AchievementCard } from '../components/modules/AchievementCard';
import { RankLadder } from '../components/modules/RankLadder';
import { ACHIEVEMENT_BY_ID } from '../data/achievements';
import { DIRECTIONS } from '../data/directions';
import { PHOTO_BY_ID } from '../data/photos';
import { PLACES } from '../data/places';
import { photoUrl, iconUrl } from '../lib/assets';
import { scrollToId } from '../lib/scroll';
import { formatDate, daysUntil } from '../lib/date';
import { rankProgress, unlockedCount } from '../store/selectors';
import { useApp } from '../store/AppState';
import { usePageMeta } from '../hooks/usePageMeta';
import styles from './Home.module.css';

const HERO_STICKERS = ['shumaher-na-minimalkah', 'dzhon-uik', 'ikar-no-s-zapaskoy'];
const SHELF = [
  'shumaher-na-minimalkah',
  'moloko-tozhe-rezultat',
  'shag-v-bezdnu',
  'forsazh-dosaaf-drift',
  'ikar-no-s-zapaskoy',
  'dzhon-uik',
  'sobaka-podozrevaka',
  'zheleznyy-chelovek',
];

const STEPS = [
  {
    title: 'Учись',
    text: 'Платите за курс — 5–10% возвращается баллами. Автошкола, спецтехника, ГИМС, кинология.',
  },
  {
    title: 'Копи',
    text: 'Задания дня, мероприятия, соревнования и рекомендации друзей. Один балл равен рублю.',
  },
  {
    title: 'Трать',
    text: 'Тир, картинг, аэротруба, мерч. На впечатления — до 100%, на обучение — до 30%.',
  },
];

const INTEREST_CATEGORY: Record<string, string> = {
  'Авто': 'driving',
  'Оружие': 'shooting',
  'Небо': 'sky',
  'Техника': 'sport',
  'Медицина': 'medical',
  'Собаки': 'cyno',
};

export function Home() {
  usePageMeta(
    'Программа лояльности',
    '1 балл = 1 ₽, 105 достижений и 10 званий. Учитесь в автошколе ДОСААФ и копите баллы на тир, картинг и прыжок.',
  );
  const { state } = useApp();
  const count = unlockedCount(state);
  const progress = rankProgress(count);
  const currentLevel = progress.current.level;
  const promoDays = state.promo ? daysUntil(state.promo.expiresAt) : 0;

  const directions = useMemo(() => {
    const preferred = state.interests.map((interest) => INTEREST_CATEGORY[interest]).filter(Boolean);
    return [...DIRECTIONS].sort((a, b) => {
      const ai = preferred.indexOf(a.category);
      const bi = preferred.indexOf(b.category);
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
    });
  }, [state.interests]);

  const scrollToHow = () => {
    scrollToId('how');
  };

  return (
    <>
      <section className={styles.hero}>
        <Container className={styles.heroGrid}>
          <div className={styles.heroText}>
            <p className={styles.heroKicker}>Программа лояльности ДОСААФ</p>
            <h1 className={styles.heroTitle}>Курс окупается впечатлениями</h1>
            <p className={`lead ${styles.heroLead}`}>
              1 балл = 1 ₽. Учитесь в автошколе — копите на тир, картинг и прыжок. 105 достижений и 10 званий
              в придачу.
            </p>
            <div className={styles.heroActions}>
              <ButtonLink to={state.user ? '/cabinet' : '/login'} size="lg">
                Начать копить
              </ButtonLink>
              <Button variant="secondary" size="lg" onClick={scrollToHow}>
                Как это работает
              </Button>
            </div>
            <p className={styles.heroNote}>Бесплатно. Баллы начисляет инструктор по QR-коду.</p>
          </div>

          <div className={styles.heroVisual}>
            <img
              className={styles.heroPhoto}
              src={photoUrl(PHOTO_BY_ID.hero.src)}
              alt="Парашютисты в небе над аэродромом"
              width={800}
              height={1000}
            />
            {HERO_STICKERS.map((id, index) => {
              const sticker = ACHIEVEMENT_BY_ID[id];
              if (!sticker) return null;
              return (
                <img
                  key={id}
                  className={`${styles.heroSticker} ${styles[`s${index + 1}`]}`}
                  src={iconUrl(sticker.icon, 448)}
                  alt=""
                  aria-hidden="true"
                />
              );
            })}
          </div>
        </Container>
      </section>

      <div className={styles.statsBand}>
        <Container>
          <div className={styles.stats}>
            <div className={styles.statItem}>
              <Stat value="105" label="достижений в девяти категориях" />
            </div>
            <div className={styles.statItem}>
              <Stat value="10" label="званий от рекрута до легенды" />
            </div>
            <div className={styles.statItem}>
              <Stat value="100%" label="можно списать на впечатления" />
            </div>
            <div className={styles.statItem}>
              <Stat value="30%" label="скидка баллами на обучение" />
            </div>
          </div>
        </Container>
      </div>

      <Section
        id="how"
        title="Как это работает"
        lead="Три шага, которые повторяются. Чем чаще возвращаетесь, тем больше копится."
      >
        <div className={styles.steps}>
          {STEPS.map((step, index) => (
            <div className={styles.step} key={step.title}>
              <span className={styles.stepNum}>0{index + 1}</span>
              <h3 className={styles.stepTitle}>{step.title}</h3>
              <p className={styles.stepText}>{step.text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section
        id="directions"
        title="Куда пойти учиться"
        lead="Шесть направлений, где баллы начисляются и тратятся. Полный список — в каталоге достижений."
      >
        <div className={styles.dirGrid}>
          {directions.map((direction) => {
            const photo = PHOTO_BY_ID[direction.photoId];
            if (!photo) return null;
            return (
              <a
                className={styles.dirCard}
                key={direction.id}
                href={`#/achievements?category=${direction.category}`}
              >
                <img
                  className={styles.dirPhoto}
                  src={photoUrl(photo.src)}
                  alt={photo.alt}
                  width={800}
                  height={600}
                  loading="lazy"
                />
                <div className={styles.dirBody}>
                  <h3 className={styles.dirTitle}>{direction.title}</h3>
                  <p className={styles.dirText}>{direction.text}</p>
                </div>
              </a>
            );
          })}
        </div>
      </Section>

      <Section
        id="places"
        tone="surface"
        title="Где это происходит"
        lead="Сайт — концепт программы лояльности. Эти организации ДОСААФ работают уже сейчас: там учат, стреляют, летают и дрессируют."
      >
        <ul className={styles.places}>
          {PLACES.map((place) => (
            <li key={place.id}>
              <a
                className={styles.placeRow}
                href={place.url}
                target="_blank"
                rel="noreferrer noopener"
              >
                <span className={styles.placeDirection}>{place.direction}</span>
                <span className={styles.placeBody}>
                  <span className={styles.placeTitle}>{place.title}</span>
                  <span className={styles.placeNote}>{place.note}</span>
                </span>
                <span className={styles.placeLink}>
                  {place.domain}
                  <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden="true">
                    <path d="M3 9L9 3M9 3H4M9 3v5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                  <span className="visually-hidden">Откроется в новой вкладке</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="От рекрута до легенды" lead="Звание зависит от числа собранных достижений.">
        <RankLadder currentLevel={currentLevel} />
        <p className={styles.rankCaption}>
          {state.user
            ? `У вас ${count} из 105 достижений — «${progress.current.title}».${progress.next ? ` Ещё ${progress.toNext} — и «${progress.next.title}».` : ' Это максимум.'}`
            : '12 достижений — это «Штурман». Дальше только практика.'}
        </p>
      </Section>

      <Section id="achievements">
        <div className={styles.shelfHead}>
          <h2 className="h2">105 способов отметить себя</h2>
          <a className={styles.shelfLink} href="#/achievements">
            Все достижения
          </a>
        </div>
        <div className={styles.shelfGrid}>
          {SHELF.map((id) => {
            const achievement = ACHIEVEMENT_BY_ID[id];
            if (!achievement) return null;
            return (
              <AchievementCard
                key={id}
                achievement={achievement}
                unlockedAt={state.unlocked[id]}
                to="/achievements"
                size="sm"
              />
            );
          })}
        </div>
      </Section>

      <Section id="faq" tone="surface" title="Вопросы" lead="Коротко о том, что чаще всего спрашивают на кассе.">
        <div className={styles.faq}>
          <Accordion
            items={[
              {
                id: 'earn',
                title: 'Как начисляются баллы?',
                content: (
                  <p>
                    5–10% от чека за курс, 250 баллов за визит по QR-коду и 25 баллов за задание дня. Ставки
                    примерные: точные условия утверждает отделение.
                  </p>
                ),
              },
              {
                id: 'burn',
                title: 'Когда сгорают баллы?',
                content: (
                  <p>
                    Обычные баллы живут 12 месяцев с последней активности, промо — 30–60 дней.
                    {state.promo
                      ? promoDays >= 0
                        ? ` Сейчас ${state.promo.amount} промо-баллов сгорят ${formatDate(state.promo.expiresAt)}, через ${promoDays} дн.`
                        : ` Сейчас ${state.promo.amount} промо-баллов уже сгорели — получите новые за визит.`
                      : ''}
                  </p>
                ),
              },
              {
                id: 'limits',
                title: 'Что нельзя оплатить баллами?',
                content: (
                  <p>
                    Обучение — только до 30% стоимости. Баллы не обмениваются на деньги и не переводятся другому
                    участнику.
                  </p>
                ),
              },
              {
                id: 'instructor',
                title: 'Что видит инструктор?',
                content: (
                  <p>
                    Только QR-код, сумму начисления и подтверждение визита. Данные профиля и история операций
                    инструктору недоступны.
                  </p>
                ),
              },
              {
                id: 'combine',
                title: 'Можно ли объединить баллы с семьёй?',
                content: (
                  <p>
                    Нет, баланс у каждого свой. Но на семейных мероприятиях баллы получают все участники, включая
                    детей.
                  </p>
                ),
              },
              {
                id: 'data',
                title: 'Где хранятся данные?',
                content: (
                  <p>
                    Это учебный демо-проект: профиль, баллы и достижения хранятся в вашем браузере и никуда не
                    отправляются.
                  </p>
                ),
              },
            ]}
          />
        </div>
      </Section>
    </>
  );
}

