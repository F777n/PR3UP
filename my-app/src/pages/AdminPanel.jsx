import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { productsAPI } from '../api/products';

const AdminPanel = () => {
  const { user, isAdmin } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock_quantity: '',
    image_url: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await productsAPI.getAll();
      setProducts(data);
      console.log('Loaded products:', data);
    } catch (error) {
      console.error('Error loading products:', error);
      setError('Ошибка при загрузке товаров: ' + (error.message || 'Неизвестная ошибка'));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('Вы уверены, что хотите удалить этот товар?')) {
      try {
        setError('');
        setSuccess('');
        await productsAPI.delete(productId);
        setSuccess('Товар успешно удален');
        loadProducts();
      } catch (error) {
        console.error('Error deleting product:', error);
        setError('Ошибка при удалении товара: ' + (error.message || 'Неизвестная ошибка'));
      }
    }
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name || '',
      description: product.description || '',
      price: product.price || '',
      stock_quantity: product.stock_quantity || '',
      image_url: product.image_url || product.image || ''
    });
    setShowProductForm(true);
    setError('');
    setSuccess('');
  };

  const handleAddProduct = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      stock_quantity: '',
      image_url: ''
    });
    setShowProductForm(true);
    setError('');
    setSuccess('');
  };

  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setSuccess('');
      
      // Валидация данных
      if (!formData.name.trim()) {
        setError('Название товара обязательно');
        return;
      }
      if (!formData.price || isNaN(formData.price) || parseFloat(formData.price) <= 0) {
        setError('Цена должна быть положительным числом');
        return;
      }
      if (!formData.stock_quantity || isNaN(formData.stock_quantity) || parseInt(formData.stock_quantity) < 0) {
        setError('Количество на складе должно быть неотрицательным числом');
        return;
      }

      const productData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        price: parseFloat(formData.price),
        stock_quantity: parseInt(formData.stock_quantity),
        image_url: formData.image_url.trim() || null
      };

      console.log('Sending product data:', productData);

      if (editingProduct) {
        await productsAPI.update(editingProduct.product_id, productData);
        setSuccess('Товар успешно обновлен');
      } else {
        await productsAPI.create(productData);
        setSuccess('Товар успешно создан');
      }

      setShowProductForm(false);
      loadProducts();
    } catch (error) {
      console.error('Error saving product:', error);
      setError('Ошибка при сохранении товара: ' + (error.message || 'Неизвестная ошибка'));
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  if (!user || !isAdmin()) {
    return (
      <div className="page">
        <h2>Панель администратора</h2>
        <div className="error">
          {!user ? 'Пожалуйста, войдите в систему' : 'Доступ запрещен. Требуются права администратора.'}
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <h2>Панель администратора</h2>
      
      {error && (
        <div className="error-message" style={{marginBottom: '1rem', padding: '1rem', background: '#ffebee', color: '#c62828', border: '1px solid #ef5350'}}>
          {error}
        </div>
      )}
      
      {success && (
        <div className="success-message" style={{marginBottom: '1rem', padding: '1rem', background: '#e8f5e9', color: '#2e7d32', border: '1px solid #4caf50'}}>
          {success}
        </div>
      )}
      
      <div className="admin-section">
        <div className="admin-header">
          <h3>Управление товарами</h3>
          <button className="add-product-btn" onClick={handleAddProduct}>
            + Добавить товар
          </button>
        </div>

        {showProductForm && (
          <div className="modal-overlay" style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}>
            <div className="modal" style={{
              background: 'white',
              padding: '2rem',
              borderRadius: '8px',
              maxWidth: '500px',
              width: '90%'
            }}>
              <h3>{editingProduct ? 'Редактировать товар' : 'Добавить товар'}</h3>
              <form onSubmit={handleSubmitProduct} className="product-form" style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
                <input
                  type="text"
                  name="name"
                  placeholder="Название товара *"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  style={{padding: '0.5rem', border: '1px solid #ddd', borderRadius: '4px'}}
                />
                <textarea
                  name="description"
                  placeholder="Описание товара"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="3"
                  style={{padding: '0.5rem', border: '1px solid #ddd', borderRadius: '4px'}}
                />
                <input
                  type="number"
                  name="price"
                  placeholder="Цена *"
                  value={formData.price}
                  onChange={handleInputChange}
                  required
                  min="0"
                  step="0.01"
                  style={{padding: '0.5rem', border: '1px solid #ddd', borderRadius: '4px'}}
                />
                <input
                  type="number"
                  name="stock_quantity"
                  placeholder="Количество на складе *"
                  value={formData.stock_quantity}
                  onChange={handleInputChange}
                  required
                  min="0"
                  style={{padding: '0.5rem', border: '1px solid #ddd', borderRadius: '4px'}}
                />
                <input
                  type="url"
                  name="image_url"
                  placeholder="Ссылка на изображение"
                  value={formData.image_url}
                  onChange={handleInputChange}
                  style={{padding: '0.5rem', border: '1px solid #ddd', borderRadius: '4px'}}
                />
                <div className="form-actions" style={{display: 'flex', gap: '1rem', justifyContent: 'flex-end'}}>
                  <button type="submit" className="save-btn" style={{
                    padding: '0.5rem 1rem',
                    background: '#4caf50',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}>
                    {editingProduct ? 'Обновить' : 'Создать'}
                  </button>
                  <button 
                    type="button" 
                    className="cancel-btn"
                    onClick={() => setShowProductForm(false)}
                    style={{
                      padding: '0.5rem 1rem',
                      background: '#f44336',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    Отмена
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {loading ? (
          <div className="loading">Загрузка товаров...</div>
        ) : (
          <div className="products-list" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '1rem',
            marginTop: '1rem'
          }}>
            {products.map(product => (
              <div key={product.product_id} className="admin-product-card" style={{
                border: '1px solid #ddd',
                borderRadius: '8px',
                padding: '1rem',
                display: 'flex',
                flexDirection: 'column'
              }}>
                <img 
                  src={product.image_url || product.image} 
                  alt={product.name}
                  style={{
                    width: '100%',
                    height: '200px',
                    objectFit: 'cover',
                    borderRadius: '4px',
                    marginBottom: '1rem'
                  }}
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/300x200?text=No+Image';
                  }}
                />
                <div className="product-info" style={{flex: 1}}>
                  <h4 style={{margin: '0 0 0.5rem 0'}}>{product.name}</h4>
                  <p className="product-description" style={{
                    margin: '0 0 0.5rem 0',
                    color: '#666',
                    fontSize: '0.9rem'
                  }}>{product.description}</p>
                  <p className="product-price" style={{
                    margin: '0 0 0.5rem 0',
                    fontWeight: 'bold',
                    fontSize: '1.1rem'
                  }}>{product.price} ₽</p>
                  <p className="product-stock" style={{
                    margin: 0,
                    color: product.stock_quantity > 0 ? '#4caf50' : '#f44336'
                  }}>В наличии: {product.stock_quantity}</p>
                </div>
                <div className="product-actions" style={{
                  display: 'flex',
                  gap: '0.5rem',
                  marginTop: '1rem'
                }}>
                  <button 
                    className="edit-btn"
                    onClick={() => handleEditProduct(product)}
                    style={{
                      flex: 1,
                      padding: '0.5rem',
                      background: '#2196f3',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    Редактировать
                  </button>
                  <button 
                    className="delete-btn"
                    onClick={() => handleDeleteProduct(product.product_id)}
                    style={{
                      flex: 1,
                      padding: '0.5rem',
                      background: '#f44336',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    Удалить
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;