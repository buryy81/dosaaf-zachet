import { render, screen } from '@testing-library/react';
import type { ReactElement } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary';

function Broken(): ReactElement {
  throw new Error('boom');
}

describe('ErrorBoundary', () => {
  it('показывает экран восстановления вместо белой страницы', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>,
    );
    expect(screen.getByText('Что-то пошло не так')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Сбросить демо/ })).toBeInTheDocument();
    spy.mockRestore();
  });
});
