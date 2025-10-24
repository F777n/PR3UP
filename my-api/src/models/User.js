import pool from '../config/database.js';
import bcrypt from 'bcrypt';

export const User = {
  async findByEmail(email) {
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    return result.rows[0];
  },

  async findById(id) {
    const result = await pool.query(
      'SELECT user_id, email, first_name, last_name, role_id, created_at FROM users WHERE user_id = $1',
      [id]
    );
    return result.rows[0];
  },

  async create(user) {
    const { email, password, first_name, last_name, role_id } = user;
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const result = await pool.query(
      `INSERT INTO users (email, password, first_name, last_name, role_id) 
       VALUES ($1, $2, $3, $4, $5) RETURNING user_id, email, first_name, last_name, role_id`,
      [email, hashedPassword, first_name, last_name, role_id || 2]
    );
    return result.rows[0];
  }
};