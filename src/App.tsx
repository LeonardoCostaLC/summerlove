import { Link, Outlet } from 'react-router-dom';
import React from 'react';
import './App.css';

function App() {
  return (
    <div className="app">
      <header>
        <h1>Summer Love 027</h1>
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
