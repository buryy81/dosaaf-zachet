import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { createInitialState } from '../data/initialState';
import { AppProvider } from '../store/AppState';
import { ToastProvider } from '../store/ToastProvider';
import { Rewards } from './Rewards';

function renderWithPoints(points: number) {
  const base = createInitialState('2026-12-10');
  return render(
    <MemoryRouter initialEntries={['/rewards']}>
      <AppProvider
        initialState={{ ...base, points, user: { name: 'Иванов Иван', email: 'demo@dosaaf.ru', birthday: '' } }}
      >
        <ToastProvider>
          <Rewards />
        </ToastProvider>
      </AppProvider>
    </MemoryRouter>,
  );
}

describe('Rewards', () => {
  it('блокирует награду, когда не хватает одного балла', () => {
    renderWithPoints(149);
    const coffee = screen.getByText('Кофе на автодроме').closest('article');
    expect(coffee).toBeTruthy();
    expect(within(coffee!).queryByRole('button', { name: /Списать/ })).not.toBeInTheDocument();
    expect(within(coffee!).getByText(/Не хватает 1 балл/)).toBeInTheDocument();
  });

  it('разрешает списание при балансе ровно равном цене', () => {
    renderWithPoints(150);
    const coffee = screen.getByText('Кофе на автодроме').closest('article');
    expect(within(coffee!).getByRole('button', { name: /Списать/ })).toBeEnabled();
  });

  it('списывает баллы и открывает «Транжиру»', () => {
    renderWithPoints(1500);
    const coffee = screen.getByText('Кофе на автодроме').closest('article');
    fireEvent.click(within(coffee!).getByRole('button', { name: 'Списать' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Списать 150' }));
    expect(screen.getByText(/Списано 150/)).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toHaveTextContent('Транжира');
  });
});
