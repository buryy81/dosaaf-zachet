import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { createInitialState } from '../data/initialState';
import { AppProvider } from '../store/AppState';
import { Achievements } from './Achievements';

function renderAt(url: string) {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <AppProvider initialState={createInitialState('2026-12-10')}>
        <Achievements />
      </AppProvider>
    </MemoryRouter>,
  );
}

describe('Achievements', () => {
  it('фильтрует по категории из адреса и показывает условие', () => {
    renderAt('/achievements?category=shooting');
    expect(screen.getByText('Ворошиловский стрелок')).toBeInTheDocument();
    expect(screen.getByText('Выбить 45+ из 50 очков в тире')).toBeInTheDocument();
    expect(screen.queryByText('Шумахер на минималках')).not.toBeInTheDocument();
  });

  it('не раскрывает условие закрытого секретного достижения', () => {
    renderAt('/achievements');
    const secret = screen.getByRole('button', { name: /Ветеран приложения/ });
    expect(secret).toHaveAttribute('aria-label', 'Ветеран приложения: секретное достижение');
    expect(screen.queryByText(/Провести в программе лояльности ровно 1 год/)).not.toBeInTheDocument();
  });

  it('сбрасывает неизвестную категорию и не падает', () => {
    renderAt('/achievements?category=мусор');
    expect(screen.getByText('Шумахер на минималках')).toBeInTheDocument();
    expect(screen.getByText('Ворошиловский стрелок')).toBeInTheDocument();
  });

  it('ищет по названию и условию', () => {
    renderAt('/achievements');
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'тир' } });
    expect(screen.getByText(/Молоко/)).toBeInTheDocument();
    expect(screen.queryByText('Дальнобойщик')).not.toBeInTheDocument();
  });

  it('показывает пустое состояние и сбрасывает фильтры', () => {
    renderAt('/achievements');
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'абракадабра' } });
    expect(screen.getByText('Ничего не нашлось')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Сбросить фильтры' }));
    expect(screen.getByText('Шумахер на минималках')).toBeInTheDocument();
  });
});
