const db = require('../config/db');
const bcrypt = require('bcryptjs');

const User = {
  // Create new user
  create: async ({ name, email, password, role = 'user', status = 'active' }) => {
    const hashedPassword = await bcrypt.hash(password, 10);
    const sql = `INSERT INTO users (name, email, password, role, status) VALUES (?, ?, ?, ?, ?)`;
    const [result] = await db.execute(sql, [name, email, hashedPassword, role, status]);
    return result;
  },

  // Find user by email
  findByEmail: async (email) => {
    const sql = `SELECT * FROM users WHERE email = ?`;
    const [rows] = await db.execute(sql, [email]);
    return rows[0];
  },

  // Find user by ID
  findById: async (id) => {
    const sql = `SELECT * FROM users WHERE id = ?`;
    const [rows] = await db.execute(sql, [id]);
    return rows[0];
  },

  // Update user
  update: async (id, fields = {}) => {
    const updates = [];
    const values = [];

    for (const key of ['name', 'email', 'role', 'status', 'password']) {
      if (fields[key] !== undefined) {
        if (key === 'password') {
          updates.push(`${key} = ?`);
          values.push(await bcrypt.hash(fields[key], 10));
        } else {
          updates.push(`${key} = ?`);
          values.push(fields[key]);
        }
      }
    }

    if (!updates.length) return null;

    // Add updated_at
    updates.push(`updated_at = NOW()`);

    values.push(id);
    const sql = `UPDATE users SET ${updates.join(', ')} WHERE id = ?`;
    const [result] = await db.execute(sql, values);
    return result;
  },

  // Delete user
  delete: async (id) => {
    const sql = `DELETE FROM users WHERE id = ?`;
    const [result] = await db.execute(sql, [id]);
    return result;
  },

  // Fetch all users
  getAll: async () => {
    const sql = `SELECT id, name, email, role, status, created_at FROM users`;
    const [rows] = await db.execute(sql);
    return rows;
  }
};

module.exports = User;
