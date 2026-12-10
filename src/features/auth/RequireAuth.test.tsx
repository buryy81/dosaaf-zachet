import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { createInitialState } from '../../data/initialState';
import { AppProvider } from '../../store/AppState';
import { RequireAuth } from './RequireAuth';

function renderAt(user: { name: string; email: string; birthday: string } | null) {
  const base = createInitialState('2026-12-10');
  return render(
    <MemoryRouter initialEntries={['/cabinet']}>
      <AppProvider initialState={{ ...base, user }}>
        <Routes>
          <Route path="/login" element={<div>страница входа</div>} />
          <Route
            path="/cabinet"
            element={
              <RequireAuth>
                <div>кабинет</div>
              </RequireAuth>
            }
          />
        </Routes>
      </AppProvider>
    </MemoryRouter>,
  );
}

describe('RequireAuth', () => {
  it('уводит на вход без пользователя', () => {
    renderAt(null);
    expect(screen.getByText('страница входа')).toBeInTheDocument();
  });

  it('показывает кабинет авторизованному', () => {
    renderAt({ name: 'Иванов Иван', email: 'ivan@example.com', birthday: '' });
    expect(screen.getByText('кабинет')).toBeInTheDocument();
  });
});
