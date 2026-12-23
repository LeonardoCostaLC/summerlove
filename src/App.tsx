import { Link, Outlet } from 'react-router-dom';
import React from 'react';
import './App.css';

function App() {
  return (
    <div className="app">
      <header>
        <Link to="/" className="brand">Summer Love 027</Link>
        <nav>
          <Link to="/">Início</Link>
          <Link to="/sacola">Sacola</Link>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}

export default App;
