import pool from '../config/database.js';

export const orderController = {
  async createOrder(req, res) {
    const client = await pool.connect();
    
    try {
      const { user_id, total_amount, items } = req.body;

      if (!items || items.length === 0) {
        return res.status(400).json({ message: 'Корзина пуста' });
      }

      await client.query('BEGIN');

      // Create order
      const orderResult = await client.query(
        `INSERT INTO orders (user_id, total_amount, status_id) 
         VALUES ($1, $2, 1) RETURNING *`,
        [user_id, total_amount]
      );

      const order = orderResult.rows[0];

      // Add order items
      for (const item of items) {
        await client.query(
          `INSERT INTO order_items (order_id, product_id, quantity, price) 
           VALUES ($1, $2, $3, $4)`,
          [order.order_id, item.product_id, item.quantity, item.price]
        );
      }

      await client.query('COMMIT');
      res.status(201).json(order);
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Create order error:', error);
      res.status(500).json({ message: 'Ошибка при создании заказа' });
    } finally {
      client.release();
    }
  },

  async getUserOrders(req, res) {
    try {
      const { user_id } = req.params;
      const result = await pool.query(
        `SELECT o.*, os.status_name 
         FROM orders o
         LEFT JOIN order_statuses os ON o.status_id = os.status_id
         WHERE o.user_id = $1
         ORDER BY o.order_date DESC`,
        [user_id]
      );
      res.json(result.rows);
    } catch (error) {
      console.error('Get orders error:', error);
      res.status(500).json({ message: 'Ошибка при получении заказов' });
    }
  },

  async getAllOrders(req, res) {
    try {
      const result = await pool.query(
        `SELECT o.*, os.status_name, u.email, u.first_name, u.last_name
         FROM orders o
         LEFT JOIN order_statuses os ON o.status_id = os.status_id
         LEFT JOIN users u ON o.user_id = u.user_id
         ORDER BY o.order_date DESC`
      );
      res.json(result.rows);
    } catch (error) {
      console.error('Get all orders error:', error);
      res.status(500).json({ message: 'Ошибка при получении заказов' });
    }
  }
};