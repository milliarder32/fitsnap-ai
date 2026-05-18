import React from 'react';
import { Link } from 'react-router-dom';

const Layout: React.FC<{children: React.ReactNode}> = ({ children }) => {
  return (
    <div className="container">
      <header className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">FitSnap AI</h1>
          <p className="text-sm text-gray-500">Локальный трекер калорий</p>
        </div>
        <nav className="flex gap-2">
          <Link className="btn-primary text-sm" to="/">Главная</Link>
          <Link className="btn-primary text-sm" to="/camera">Камера</Link>
          <Link className="btn-primary text-sm" to="/history">История</Link>
          <Link className="btn-primary text-sm" to="/settings">Профиль</Link>
        </nav>
      </header>
      {children}
    </div>
  );
};

export default Layout;
