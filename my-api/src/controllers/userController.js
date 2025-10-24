import pool from '../config/database.js';

export const userController = {
  async getProfile(req, res) {
    try {
      const { user_id } = req.params;
      
      const result = await pool.query(
        `SELECT user_id, email, first_name, last_name, role_id, created_at, updated_at 
         FROM users WHERE user_id = $1`,
        [user_id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Пользователь не найден' });
      }

      res.json(result.rows[0]);
    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({ message: 'Ошибка при получении профиля' });
    }
  },

  async updateProfile(req, res) {
    try {
      const { user_id } = req.params;
      const { first_name, last_name, email } = req.body;

      const result = await pool.query(
        `UPDATE users 
         SET first_name = $1, last_name = $2, email = $3, updated_at = CURRENT_TIMESTAMP
         WHERE user_id = $4 
         RETURNING user_id, email, first_name, last_name, role_id, created_at, updated_at`,
        [first_name, last_name, email, user_id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Пользователь не найден' });
      }

      res.json(result.rows[0]);
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({ message: 'Ошибка при обновлении профиля' });
    }
  },

  async getAllUsers(req, res) {
    try {
      const result = await pool.query(
        `SELECT user_id, email, first_name, last_name, role_id, created_at, updated_at 
         FROM users 
         ORDER BY created_at DESC`
      );

      res.json(result.rows);
    } catch (error) {
      console.error('Get all users error:', error);
      res.status(500).json({ message: 'Ошибка при получении пользователей' });
    }
  },

  async getUserById(req, res) {
    try {
      const { id } = req.params;

      const result = await pool.query(
        `SELECT user_id, email, first_name, last_name, role_id, created_at, updated_at 
         FROM users WHERE user_id = $1`,
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Пользователь не найден' });
      }

      res.json(result.rows[0]);
    } catch (error) {
      console.error('Get user by id error:', error);
      res.status(500).json({ message: 'Ошибка при получении пользователя' });
    }
  },

  async updateUserRole(req, res) {
    try {
      const { id } = req.params;
      const { role_id } = req.body;

      const result = await pool.query(
        `UPDATE users 
         SET role_id = $1, updated_at = CURRENT_TIMESTAMP
         WHERE user_id = $2 
         RETURNING user_id, email, first_name, last_name, role_id, created_at, updated_at`,
        [role_id, id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Пользователь не найден' });
      }

      res.json(result.rows[0]);
    } catch (error) {
      console.error('Update user role error:', error);
      res.status(500).json({ message: 'Ошибка при обновлении роли пользователя' });
    }
  }
};