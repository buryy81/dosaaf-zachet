import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Container } from '../components/layout/Container';
import { Button, Field } from '../components/ui/primitives';
import { useApp } from '../store/AppState';
import { usePageMeta } from '../hooks/usePageMeta';
import styles from './Login.module.css';

type LocationState = { from?: string } | null;

export function Login() {
  usePageMeta('Вход', 'Вход в программу лояльности ДОСААФ «Зачёт».');
  const { state, dispatch } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as LocationState)?.from ?? '/cabinet';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (state.user) return <Navigate to={from} replace />;

  const login = (name: string, mail: string) => {
    dispatch({ type: 'LOGIN', name, email: mail });
    navigate(from, { replace: true });
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Введи e-mail и пароль');
      return;
    }
    setError('');
    login('Иванов Иван', email.trim());
  };

  return (
    <Container className={styles.wrap}>
      <div className={styles.intro}>
        <h1 className="h1">Вход в «Зачёт»</h1>
        <p className={`lead ${styles.lead}`}>
          Баллы, звание и достижения привязаны к одному аккаунту. Это демо: подойдёт любой e-mail и пароль.
        </p>
        <ul className={styles.list}>
          <li>Баланс и история начислений</li>
          <li>105 достижений и 10 званий</li>
          <li>Каталог наград и списание баллов</li>
        </ul>
      </div>

      <form className={styles.form} onSubmit={submit} noValidate>
        <h2 className={styles.formTitle}>Войти</h2>
        <Field
          label="E-mail"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={error || undefined}
          placeholder="ivan@example.com"
        />
        <Field
          label="Пароль"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Любой пароль"
        />
        <Button type="submit" size="lg" full>
          Войти
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="lg"
          full
          onClick={() => login('Иванов Иван', 'demo@dosaaf.ru')}
        >
          Войти как демо-участник
        </Button>
        <p className={styles.note}>
          Регистрация не нужна. В демо нет сервера: профиль хранится в вашем браузере.
        </p>
      </form>
    </Container>
  );
}
