import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { formatNumber } from '../../lib/format';
import { logoUrl } from '../../lib/assets';
import { useApp } from '../../store/AppState';
import { ButtonLink } from '../ui/primitives';
import { Container } from './Container';
import styles from './layout.module.css';

const NAV = [
  { to: '/achievements', label: 'Достижения' },
  { to: '/rewards', label: 'Награды' },
];

export function Header() {
  const { state } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const scrollToDirections = () => {
    setMenuOpen(false);
    const scroll = () =>
      document.getElementById('directions')?.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      });
    if (location.pathname !== '/') {
      navigate('/');
      window.setTimeout(scroll, 80);
    } else {
      scroll();
    }
  };

  return (
    <header className={styles.header}>
      <Container className={styles.headerInner}>
        <Link to="/" className={styles.brand} aria-label="ДОСААФ, на главную">
          <img className={styles.brandLogo} src={logoUrl()} alt="" width={38} height={38} />
          <span className={styles.brandText}>
            <span className={styles.brandName}>ДОСААФ</span>
            <span className={styles.brandProduct}>Зачёт</span>
          </span>
        </Link>

        <nav className={styles.nav} aria-label="Основное меню">
          <button type="button" className={styles.navButton} onClick={scrollToDirections}>
            Направления
          </button>
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => (isActive ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.actions}>
          {state.user && (
            <Link to="/cabinet" className={styles.points} aria-label={`Баланс: ${formatNumber(state.points)} баллов`}>
              <span className={styles.pointsValue}>{formatNumber(state.points)}</span>
              <span className={styles.pointsLabel}>баллов</span>
            </Link>
          )}
          {state.user ? (
            <Link to="/profile" className={styles.profile}>
              {state.user.name}
            </Link>
          ) : (
            <ButtonLink to="/login" variant="secondary" size="sm">
              Войти
            </ButtonLink>
          )}
          <button
            type="button"
            className={styles.menuButton}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span className={styles.menuIcon} data-open={menuOpen} aria-hidden="true" />
            <span className="visually-hidden">Меню</span>
          </button>
        </div>
      </Container>

      {menuOpen && (
        <div className={styles.mobilePanel} id="mobile-menu">
          <Container>
            <nav className={styles.mobileNav} aria-label="Мобильное меню">
              <button type="button" className={styles.mobileLink} onClick={scrollToDirections}>
                Направления
              </button>
              {NAV.map((item) => (
                <NavLink key={item.to} to={item.to} className={styles.mobileLink}>
                  {item.label}
                </NavLink>
              ))}
              {state.user ? (
                <>
                  <NavLink to="/cabinet" className={styles.mobileLink}>
                    Кабинет · {formatNumber(state.points)} баллов
                  </NavLink>
                  <NavLink to="/profile" className={styles.mobileLink}>
                    Профиль
                  </NavLink>
                </>
              ) : (
                <NavLink to="/login" className={styles.mobileLink}>
                  Войти
                </NavLink>
              )}
            </nav>
          </Container>
        </div>
      )}
    </header>
  );
}
