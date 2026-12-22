import React from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import App from './App';
import './index.css';
import { AuthProvider } from './funcionalidades/auth/AuthProvider';
import { RequireAdmin } from './funcionalidades/auth/RequireAdmin';
import { AdminHome } from './paginas/admin/AdminHome';
import { LoginAdmin } from './paginas/admin/LoginAdmin';

const router = createBrowserRouter([
  {
    path: '/',
    Component: App,
    children: [
      {
        index: true,
        Component: () => <h1>Summer Love 027 - Loja</h1>
      },
      {
        path: 'produto/:slug',
        Component: () => <h1>Produto - placeholder</h1>
      },
      {
        path: 'sacola',
        Component: () => <h1>Sacola - placeholder</h1>
      },
      {
        path: 'checkout',
        Component: () => <h1>Checkout - placeholder</h1>
      },
      { path: 'admin/login', Component: LoginAdmin },
      {
        path: 'admin',
        element: <RequireAdmin><AdminHome /></RequireAdmin>,
      },
    ]
  },
  {
    path: '*',
    Component: () => <h1>Página não encontrada</h1>
  }
]);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  </React.StrictMode>
);
