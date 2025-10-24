import axios from 'axios';

const API_URL = 'http://localhost:3001/api';

export const ordersAPI = {
  async create(orderData) {
    const response = await axios.post(`${API_URL}/orders`, orderData);
    return response.data;
  },

  async getUserOrders(user_id) {
    const response = await axios.get(`${API_URL}/orders/user/${user_id}`);
    return response.data;
  },

  async getAllOrders() {
    const response = await axios.get(`${API_URL}/orders/all`);
    return response.data;
  }
};