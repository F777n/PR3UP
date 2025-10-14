import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    // Простая имитация входа
    if (username && password) {
      // Редирект на dashboard после успешного входа
      navigate('/dashboard');
    }
  };

  return (
    <div className="page">
      <div className="login-container">
        <h2>Вход в систему</h2>
        <form onSubmit={handleSubmit} className="login-form">
          <input
            type="text"
            placeholder="Имя пользователя"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="login-input"
          />
          <input
            type="password"
            placeholder="Пароль"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="login-input"
          />
          <button type="submit" className="login-btn">
            Войти
          </button>
        </form>
        <p className="login-hint">
          Подсказка: введите любые данные для тестирования
        </p>
      </div>
    </div>
  );
};

export default Login;