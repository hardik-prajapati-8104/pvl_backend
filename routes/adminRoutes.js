const express = require('express');
const router = express.Router();
const { loginAdmin, logoutAdmin } = require('../controllers/adminController');
const adminAuth = require('../middleware/adminAuth');

// Admin login
router.post('/login', loginAdmin);

// Admin logout
router.post('/logout', logoutAdmin);

// ✅ Test session
router.get('/check-session', (req, res) => {
  if (req.session && req.session.admin) {
    res.json({
      message: 'Session exists',
      sessionData: req.session,     // send full session object
      sessionID: req.sessionID,     // session ID/key
      admin: req.session.admin      // admin data stored in session
    });
  } else {
    res.status(401).json({ message: 'No session found' });
  }
});

// ✅ Protected dashboard
router.get('/dashboard', adminAuth, (req, res) => {
  res.json({
    message: 'Welcome to admin dashboard',
    sessionData: req.session,     // full session object
    sessionID: req.sessionID,
    admin: req.session.admin
  });
});

module.exports = router;
