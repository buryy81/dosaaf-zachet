import { Component, type ErrorInfo, type ReactNode } from 'react';
import { clearState } from '../store/persistence';
import styles from './ErrorBoundary.module.css';

type Props = { children: ReactNode };
type State = { error: Error | null };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Критическая ошибка интерфейса', error, info.componentStack);
  }

  private reset = () => {
    clearState();
    this.setState({ error: null });
    window.location.hash = '#/';
    window.location.reload();
  };

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className={styles.wrap}>
        <div className={styles.box}>
          <h1 className={styles.title}>Что-то пошло не так</h1>
          <p className={styles.text}>
            Похоже, сохранённые данные демо повреждены. Сбросьте прогресс — сайт откроется заново с чистого
            листа.
          </p>
          <button type="button" className={styles.button} onClick={this.reset}>
            Сбросить демо и открыть заново
          </button>
        </div>
      </div>
    );
  }
}
