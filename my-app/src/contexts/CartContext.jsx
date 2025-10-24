import React, { createContext, useContext, useReducer, useEffect } from 'react';

const CartContext = createContext();

function insertItem(state, product) {
  const found = state.items.find(i => i.id === product.id);
  if (found) {
    return {
      ...state,
      items: state.items.map(i =>
        i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
      )
    };
  }
  return {
    ...state,
    items: [...state.items, { 
      ...product, 
      quantity: 1,
      // Добавляем image_url на основе image
      image_url: product.image || product.image_url 
    }]
  };
}

function removeItem(state, id) {
  return {
    ...state,
    items: state.items.filter(i => i.id !== id)
  };
}

function modifyItem(state, id, quantity) {
  return {
    ...state,
    items: state.items.map(i =>
      i.id === id ? { ...i, quantity } : i
    )
  };
}

function clearItems(state) {
  return { ...state, items: [] };
}

function loadItems(state, loadedItems) {
  return { ...state, items: loadedItems || [] };
}

const ACTION_HANDLERS = {
  insert: insertItem,
  remove: removeItem,
  modify: modifyItem,
  clear: clearItems,
  load: loadItems
};

function reducer(state, action) {
  const handler = ACTION_HANDLERS[action.type];
  return handler ? handler(state, ...(action.args || [])) : state;
}

function getInitialCart() {
  try {
    const savedData = localStorage.getItem('cart');
    if (!savedData) return { items: [] };
    const parsed = JSON.parse(savedData);
    return { items: Array.isArray(parsed) ? parsed : [] };
  } catch {
    console.error('Не удалось сохранить корзину');
    return { items: [] };
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, getInitialCart);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('cart') || '[]');
      dispatch({ type: 'load', args: [saved] });
    } catch (err) {
      console.error('Не удалось загрузить корзину ', err);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('cart', JSON.stringify(state.items));
    } catch (err) {
      console.error('Не удалось сохранить корзину', err);
    }
  }, [state.items]);

  const addToCart = product => dispatch({ type: 'insert', args: [product] });
  const removeFromCart = id => dispatch({ type: 'remove', args: [id] });
  const updateQuantity = (id, quantity) => {
    if (quantity <= 0) removeFromCart(id);
    else dispatch({ type: 'modify', args: [id, quantity] });
  };
  const clearCart = () => dispatch({ type: 'clear' });

  const getTotalPrice = () =>
    state.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const getTotalItems = () =>
    state.items.reduce((sum, item) => sum + item.quantity, 0);

  const isInCart = id => state.items.some(item => item.id === id);

  return (
    <CartContext.Provider
      value={{
        cart: state,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getTotalPrice,
        getTotalItems,
        isInCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart должен использоваться внутри CartProvider');
  }
  return context;
}