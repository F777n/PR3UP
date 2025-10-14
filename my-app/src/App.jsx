import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { CartProvider } from './contexts/CartContext.jsx'; // добавил .jsx
import { ThemeProvider, useTheme } from './contexts/ThemeContext.jsx'; // добавил .jsx
import Header from './components/Header';
import Home from './pages/Home';
import Cart from './pages/Cart';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import './App.css';

// Компонент для применения темы
const ThemedApp = () => {
  const { isDarkMode } = useTheme();
  
  return (
    <div className="app" data-theme={isDarkMode ? 'dark' : 'light'}>
      <Router>
        <Header />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
        </main>
      </Router>
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <CartProvider>
        <ThemedApp />
      </CartProvider>
    </ThemeProvider>
  );
}

export default App;