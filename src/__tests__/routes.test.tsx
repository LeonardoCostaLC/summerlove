import { test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, useRoutes } from 'react-router-dom';
import { AuthProvider } from '../funcionalidades/auth/AuthProvider';
import { routes } from '../routes';

function TestRoutes() { return useRoutes(routes); }

test.each([
  ['/', 'Vista os dias'],
  ['/produto/vestido', 'Essa peça está na vitrine de demonstração.'],
  ['/sacola', 'Sua sacola está vazia.'],
  ['/checkout', 'As compras online ainda estão sendo preparadas.'],
  ['/admin', 'Entrar no painel'],
])('entrada direta em %s', async (path, title) => {
  render(<AuthProvider><MemoryRouter initialEntries={[path]}><TestRoutes /></MemoryRouter></AuthProvider>);
  expect(await screen.findByText(title)).toBeTruthy();
});
