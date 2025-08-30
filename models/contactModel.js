const db = require('../config/db'); // mysql2 promise pool

const Contact = {
  // Create a new contact
  create: async ({ name, email, message }) => {
    const query = 'INSERT INTO contact (name, email, message, created_at) VALUES (?, ?, ?, NOW())';
    try {
      const [result] = await db.query(query, [name, email, message]);
      return result;
    } catch (err) {
      throw err;
    }
  },

  // Get all contacts
  getAll: async () => {
    const query = 'SELECT * FROM contact ORDER BY created_at DESC';
    try {
      const [rows] = await db.query(query);
      return rows;
    } catch (err) {
      throw err;
    }
  },

  // Get a contact by ID
  getById: async (id) => {
    const query = 'SELECT * FROM contact WHERE id = ?';
    try {
      const [rows] = await db.query(query, [id]);
      return rows[0]; // return single object
    } catch (err) {
      throw err;
    }
  },

  // Delete a contact by ID
  deleteById: async (id) => {
    const query = 'DELETE FROM contact WHERE id = ?';
    try {
      const [result] = await db.query(query, [id]);
      return result;
    } catch (err) {
      throw err;
    }
  }
};

module.exports = Contact;
