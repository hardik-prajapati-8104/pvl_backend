const Contact = require('../models/contactModel');

// Create contact
exports.submitContact = async (req, res) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const result = await Contact.create({ name, email, message });
    res.status(201).json({ message: 'Contact form submitted', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
};

// Get all contacts
exports.getAllContacts = async (req, res) => {
  try {
    const results = await Contact.getAll();
    res.json(results);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
};

// Get contact by ID
exports.getContactById = async (req, res) => {
  try {
    const id = req.params.id;
    const result = await Contact.getById(id);

    if (!result) return res.status(404).json({ error: 'Contact not found' });
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
};

// Delete contact by ID
exports.deleteContact = async (req, res) => {
  try {
    const id = req.params.id;
    const result = await Contact.deleteById(id);

    if (result.affectedRows === 0) return res.status(404).json({ error: 'Contact not found' });
    res.json({ message: 'Contact deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
};
