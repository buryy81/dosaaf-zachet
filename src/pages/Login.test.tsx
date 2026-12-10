import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { createInitialState } from '../data/initialState';
import { AppProvider } from '../store/AppState';
import { Login } from './Login';

describe('Login', () => {
  it('возвращает на страницу, с которой пришли', () => {
    const base = createInitialState('2026-12-10');
    render(
      <MemoryRouter initialEntries={[{ pathname: '/login', state: { from: '/achievements?category=shooting' } }]}>
        <AppProvider initialState={base}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/achievements" element={<div>каталог достижений</div>} />
            <Route path="/cabinet" element={<div>кабинет</div>} />
          </Routes>
        </AppProvider>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Войти как демо-участник' }));
    expect(screen.getByText('каталог достижений')).toBeInTheDocument();
  });

  it('показывает ошибку при пустых полях', () => {
    const base = createInitialState('2026-12-10');
    render(
      <MemoryRouter initialEntries={['/login']}>
        <AppProvider initialState={base}>
          <Login />
        </AppProvider>
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Войти' }));
    expect(screen.getByText('Введи e-mail и пароль')).toBeInTheDocument();
  });
});
