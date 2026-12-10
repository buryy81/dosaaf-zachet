import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { AppRoutes } from './routes';

export function App() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <>
      <a className="skip" href="#main">
        К содержимому
      </a>
      <Header />
      <main id="main">
        <AppRoutes />
      </main>
      <Footer />
    </>
  );
}
