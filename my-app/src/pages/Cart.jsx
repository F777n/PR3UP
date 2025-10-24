import React from 'react';
import { useCart } from '../contexts/CartContext';

const Cart = () => {
  const { cart, removeFromCart, updateQuantity, clearCart, getTotalPrice } = useCart();

  if (cart.items.length === 0) {
    return (
      <div className="page">
        <h2>Корзина</h2>
        <div className="empty-cart">
          <p>Ваша корзина пуста</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="cart-header">
        <h2>Корзина</h2>
        <button className="clear-btn" onClick={clearCart}>
          Очистить корзину
        </button>
      </div>
      
      <div className="cart-items">
        {cart.items.map(item => (
          <div key={item.id} className="cart-item">
            <img 
              src={item.image || item.image_url} 
              alt={item.name} 
              className="cart-item-image"
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/80x80?text=No+Image';
              }}
            />
            <div className="cart-item-info">
              <h3>{item.name}</h3>
              <p>Цена: {item.price.toLocaleString()} ₽</p>
              <div className="quantity-controls">
                <button 
                  className="quantity-btn"
                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                >
                  -
                </button>
                <span className="quantity-display">{item.quantity}</span>
                <button 
                  className="quantity-btn"
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                >
                  +
                </button>
              </div>
            </div>
            <div className="cart-item-total">
              {(item.price * item.quantity).toLocaleString()} ₽
            </div>
            <button 
              className="remove-btn"
              onClick={() => removeFromCart(item.id)}
            >
              Удалить
            </button>
          </div>
        ))}
      </div>
      
      <div className="cart-total">
        <h3>Итого: {getTotalPrice().toLocaleString()} ₽</h3>
      </div>
    </div>
  );
};

export default Cart;