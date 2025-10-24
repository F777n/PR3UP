import axios from 'axios';

const API_URL = 'http://localhost:3001/api';

export const productsAPI = {
  async getAll() {
    try {
      const response = await axios.get(`${API_URL}/products`);
      return response.data;
    } catch (error) {
      console.error('Error fetching products:', error);
      // Возвращаем пустой массив вместо ошибки
      return [];
    }
  },

  async getById(id) {
    try {
      const response = await axios.get(`${API_URL}/products/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching product:', error);
      return null;
    }
  },

  async create(productData) {
    try {
      const response = await axios.post(`${API_URL}/products`, productData);
      return response.data;
    } catch (error) {
      console.error('Error creating product:', error);
      throw { message: 'Ошибка при создании товара. Проверьте подключение к БД.' };
    }
  },

  async update(id, productData) {
    try {
      const response = await axios.put(`${API_URL}/products/${id}`, productData);
      return response.data;
    } catch (error) {
      console.error('Error updating product:', error);
      throw { message: 'Ошибка при обновлении товара. Проверьте подключение к БД.' };
    }
  },

  async delete(id) {
    try {
      const response = await axios.delete(`${API_URL}/products/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting product:', error);
      throw { message: 'Ошибка при удалении товара. Проверьте подключение к БД.' };
    }
  }
};