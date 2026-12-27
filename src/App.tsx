import { Link, Outlet } from 'react-router-dom';
import React from 'react';
import './App.css';

function App() {
  return (
    <div className="app storefront">
      <div className="announcement">Vila Velha, ES · Enviamos para todo o Brasil <span>♡</span></div>
      <header className="shop-header">
        <Link to="/" className="logo" aria-label="Summer Love, página inicial"><img src="/brand/summer-love-instagram.png" alt="Summer Love" /></Link>
        <nav aria-label="Navegação da loja"><Link to="/">Início</Link><Link to="/sacola">Sacola</Link></nav>
        <a className="bag" href="/sacola">Sacola <span>♡</span></a>
      </header>
      <main className="shop-main">
        <Outlet />
      </main>
    </div>
  );
}

export default App;
