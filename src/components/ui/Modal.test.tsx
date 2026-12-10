import { render, screen, fireEvent } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Modal } from './Modal';

function Harness({ onCloseSpy }: { onCloseSpy: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          onCloseSpy();
        }}
      >
        Открыть
      </button>
      <Modal open={open} title="Достижение" onClose={() => setOpen(false)} footer={<button type="button">Готово</button>}>
        <button type="button">Внутри</button>
      </Modal>
    </div>
  );
}

describe('Modal', () => {
  it('открывается с role=dialog и переводит фокус внутрь', () => {
    render(<Harness onCloseSpy={vi.fn()} />);
    fireEvent.click(screen.getByText('Открыть'));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog.contains(document.activeElement)).toBe(true);
  });

  it('закрывается по Esc и возвращает фокус на триггер', () => {
    const spy = vi.fn();
    render(<Harness onCloseSpy={spy} />);
    const trigger = screen.getByText('Открыть');
    trigger.focus();
    fireEvent.click(trigger);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.activeElement).toBe(trigger);
  });

  it('не выпускает Tab за пределы диалога', () => {
    render(<Harness onCloseSpy={vi.fn()} />);
    fireEvent.click(screen.getByText('Открыть'));
    const dialog = screen.getByRole('dialog');
    const items = Array.from(dialog.querySelectorAll<HTMLElement>('button'));
    const last = items[items.length - 1];
    last.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(document.activeElement).toBe(items[0]);
  });
});
