const express = require('express');
const router = express.Router();
const {
  submitContact,
  getAllContacts,
  getContactById,
  deleteContact
} = require('../controllers/contactController');

// Simple async wrapper to catch errors
const asyncHandler = fn => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Routes
router.post('/', asyncHandler(submitContact));
router.get('/', asyncHandler(getAllContacts));
router.get('/:id', asyncHandler(getContactById));
router.delete('/:id', asyncHandler(deleteContact));

module.exports = router;
