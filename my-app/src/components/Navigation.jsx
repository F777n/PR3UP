import React from 'react';
import { NavLink } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useTheme } from '../contexts/ThemeContext';

const Navigation = () => {
  const { getTotalItems } = useCart();
  const { isDarkMode, toggleTheme } = useTheme();

  return (
    <nav className="navigation">
      <div className="nav-links">
        <NavLink 
          to="/" 
          className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
        >
          Главная
        </NavLink>
        <NavLink 
          to="/cart" 
          className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
        >
          Корзина ({getTotalItems()})
        </NavLink>
        <NavLink 
          to="/login" 
          className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
        >
          Вход
        </NavLink>
      </div>
      <button className="theme-toggle" onClick={toggleTheme}>
        {isDarkMode ? '☀️' : '🌙'}
      </button>
    </nav>
  );
};

export default Navigation;