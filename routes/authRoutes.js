const express = require('express');
const router = express.Router();
const { 
  register, 
  loginUser, 
  getAllUsers, 
  updateUser, 
  deleteUser 
} = require('../controllers/authController'); // ✅ include all controller functions

// Routes
router.post('/register', register);
router.post('/login', loginUser);
router.get('/users', getAllUsers);          // Fetch all users
router.put('/users/:id', updateUser);       // Update user by ID
router.delete('/users/:id', deleteUser);    // Delete user by ID

module.exports = router;
