import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Container } from '../components/layout/Container';
import { Badge, Button, Chip, Field } from '../components/ui/primitives';
import { formatNumber, pointsWord } from '../lib/format';
import { rankProgress, unlockedCount } from '../store/selectors';
import { useApp } from '../store/AppState';
import { usePageMeta } from '../hooks/usePageMeta';
import { useToast } from '../store/ToastProvider';
import styles from './Profile.module.css';

const INTERESTS = ['Авто', 'Оружие', 'Небо', 'Собаки', 'Техника', 'Медицина'];

export function Profile() {
  usePageMeta('Профиль', 'Данные участника программы лояльности ДОСААФ, интересы и приглашения.');
  const { state, dispatch } = useApp();
  const toast = useToast();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  const count = unlockedCount(state);
  const progress = rankProgress(count);
  const refId = useMemo(() => (state.user?.email ?? 'demo').split('@')[0].replace(/\W/g, ''), [state.user?.email]);
  const refLink = `${window.location.origin}${window.location.pathname}#/login?ref=${refId}`;

  const toggleInterest = (interest: string) => {
    const next = state.interests.includes(interest)
      ? state.interests.filter((item) => item !== interest)
      : [...state.interests, interest];
    dispatch({ type: 'SET_INTERESTS', interests: next });
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(refLink);
      setCopied(true);
      toast.show('Ссылка скопирована');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.show('Не удалось скопировать. Выделите ссылку вручную.');
    }
  };

  const reset = () => {
    if (window.confirm('Сбросить прогресс? Баллы и достижения вернутся к стартовым.')) {
      dispatch({ type: 'RESET' });
      toast.show('Прогресс сброшен');
    }
  };

  const logout = () => {
    dispatch({ type: 'LOGOUT' });
    navigate('/');
  };

  return (
    <div className={styles.page}>
      <Container>
        <header className={styles.head}>
          <h1 className="h1">Профиль</h1>
          <p className={`lead ${styles.lead}`}>
            Данные участника, интересы и приглашения. Всё хранится в этом браузере.
          </p>
        </header>

        <div className={styles.grid}>
          <section className={styles.card}>
            <h2 className={styles.cardTitle}>Участник</h2>
            <div className={styles.fields}>
              <Field label="Имя" value={state.user?.name ?? ''} readOnly />
              <Field label="E-mail" value={state.user?.email ?? ''} readOnly />
              <Field
                label="Дата рождения"
                type="date"
                value={state.user?.birthday ?? ''}
                onChange={(event) => dispatch({ type: 'SET_BIRTHDAY', birthday: event.target.value })}
                hint="За неделю до дня рождения приходит бонус."
              />
            </div>

            <div className={styles.interests}>
              <p className={styles.label}>Интересы</p>
              <p className={styles.hint}>Влияют на порядок направлений на главной.</p>
              <div className={styles.chips}>
                {INTERESTS.map((interest) => (
                  <Chip
                    key={interest}
                    active={state.interests.includes(interest)}
                    onClick={() => toggleInterest(interest)}
                  >
                    {interest}
                  </Chip>
                ))}
              </div>
            </div>

            <div className={styles.actions}>
              <Button variant="secondary" onClick={reset}>
                Сбросить демо
              </Button>
              <Button variant="danger" onClick={logout}>
                Выйти
              </Button>
            </div>
          </section>

          <aside className={styles.aside}>
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Прогресс</h2>
              <div className={styles.summary}>
                <div>
                  <span className={styles.summaryLabel}>Баланс</span>
                  <strong className={styles.summaryValue}>{formatNumber(state.points)}</strong>
                  <span className={styles.summaryWord}>{pointsWord(state.points)}</span>
                </div>
                <div>
                  <span className={styles.summaryLabel}>Звание</span>
                  <strong className={styles.summarySmall}>{progress.current.title}</strong>
                  <Badge tone="gold">уровень {progress.current.level}</Badge>
                </div>
                <div>
                  <span className={styles.summaryLabel}>Достижения</span>
                  <strong className={styles.summarySmall}>{count} из 105</strong>
                  <Link className={styles.link} to="/achievements">
                    Смотреть все
                  </Link>
                </div>
              </div>
            </div>

            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Приведи бойца</h2>
              <p className={styles.text}>
                Друг регистрируется по ссылке и получает первый визит в тир. Вам — 100 баллов, ему — 100.
              </p>
              <div className={styles.refBox}>
                <code className={styles.refLink}>{refLink}</code>
              </div>
              <Button variant="secondary" full onClick={copy}>
                {copied ? 'Скопировано' : 'Скопировать ссылку'}
              </Button>
            </div>
          </aside>
        </div>
      </Container>
    </div>
  );
}
