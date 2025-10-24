import React from 'react';
import { useCart } from '../contexts/CartContext';

const Dashboard = () => {
  const { cart, getTotalItems, getTotalPrice } = useCart();

  return (
    <div className="page">
      <h2>Панель управления</h2>
      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>Товаров в корзине</h3>
          <p className="stat-number">{getTotalItems()}</p>
        </div>
        <div className="stat-card">
          <h3>Общая стоимость</h3>
          <p className="stat-number">{getTotalPrice().toLocaleString()} ₽</p>
        </div>
        <div className="stat-card">
          <h3>Количество позиций</h3>
          <p className="stat-number">{cart.items.length}</p>
        </div>
      </div>
      
      {cart.items.length > 0 && (
        <div className="recent-items">
          <h3>Недавно добавленные товары</h3>
          <div className="recent-list">
            {cart.items.slice(0, 3).map(item => (
              <div key={item.id} className="recent-item">
                <img src={item.image_url} alt={item.name} />
                <span>{item.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;