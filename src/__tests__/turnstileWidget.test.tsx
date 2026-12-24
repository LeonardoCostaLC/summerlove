import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TurnstileWidget } from '../paginas/loja/TurnstileWidget';

describe('TurnstileWidget', () => {
  it('explica quando o sitekey público ainda não foi configurado', () => {
    render(<TurnstileWidget siteKey="" onToken={vi.fn()} />);
    expect(screen.getByText(/ainda não está configurada/).textContent).toMatch(/verificação de segurança/i);
  });
});
