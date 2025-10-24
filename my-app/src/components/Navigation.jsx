import React from 'react';
import { NavLink } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';

const Navigation = () => {
  const { getTotalItems } = useCart();
  const { isDarkMode, toggleTheme } = useTheme();
  const { user, logout, isAdmin } = useAuth();

  const handleLogout = () => {
    logout();
  };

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
        
        {user ? (
          <>
            <NavLink 
              to="/dashboard" 
              className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
            >
              Панель
            </NavLink>
            {isAdmin() && (
              <NavLink 
                to="/admin" 
                className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
              >
                Админ
              </NavLink>
            )}
            <button className="logout-btn" onClick={handleLogout}>
              Выйти
            </button>
          </>
        ) : (
          <NavLink 
            to="/login" 
            className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
          >
            Вход
          </NavLink>
        )}
      </div>
      <button className="theme-toggle" onClick={toggleTheme}>
        {isDarkMode ? '☀️' : '🌙'}
      </button>
    </nav>
  );
};

export default Navigation;