import React from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import App from './App';
import './index.css';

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
      {
        path: 'admin',
        Component: () => <h1>Admin - placeholder (login required)</h1>
      }
    ]
  },
  {
    path: '*',
    Component: () => <h1>Página não encontrada</h1>
  }
]);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
