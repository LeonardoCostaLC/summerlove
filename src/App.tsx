import { Outlet } from 'react-router-dom';
import React from 'react';
import './App.css';

function App() {
  return (
    <div className="app">
      <header>
        <h1>Summer Love 027</h1>
        <nav>
          <a href="/">Início</a>
          <a href="/sacola">Sacola</a>
          <a href="/admin">Admin</a>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}

export default App;
