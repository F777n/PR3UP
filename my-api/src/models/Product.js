import pool from '../config/database.js';

export const Product = {
  async findAll() {
    const result = await pool.query(
      'SELECT * FROM products WHERE is_active = true ORDER BY product_id'
    );
    return result.rows;
  },

  async findById(id) {
    const result = await pool.query(
      'SELECT * FROM products WHERE product_id = $1 AND is_active = true',
      [id]
    );
    return result.rows[0];
  },

  async create(productData) {
    const { name, description, price, duration, image_url, stock_quantity } = productData;
    const result = await pool.query(
      `INSERT INTO products (name, description, price, duration, image_url, stock_quantity) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [name, description, price, duration, image_url, stock_quantity]
    );
    return result.rows[0];
  },

  async update(id, productData) {
    const { name, description, price, duration, image_url, stock_quantity, is_active } = productData;
    const result = await pool.query(
      `UPDATE products 
       SET name = $1, description = $2, price = $3, duration = $4, image_url = $5, 
           stock_quantity = $6, is_active = $7, updated_at = CURRENT_TIMESTAMP
       WHERE product_id = $8 RETURNING *`,
      [name, description, price, duration, image_url, stock_quantity, is_active, id]
    );
    return result.rows[0];
  },

  async delete(id) {
    const result = await pool.query(
      'UPDATE products SET is_active = false WHERE product_id = $1 RETURNING *',
      [id]
    );
    return result.rows[0];
  }
};