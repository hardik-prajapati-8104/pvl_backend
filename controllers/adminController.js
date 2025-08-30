const User = require('../models/userModel');
const bcrypt = require('bcryptjs');

exports.loginAdmin = async (req, res) => {
    try {
      const { email, password } = req.body;
  
      const admin = await User.findByEmail(email);
      if (!admin || admin.role !== 'admin') return res.status(403).json({ error: 'Not authorized' });
  
      const match = await bcrypt.compare(password, admin.password);
      if (!match) return res.status(401).json({ error: 'Invalid credentials' });
  
      // Store admin in session
      req.session.admin = {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role
      };
  
      // ✅ Send session info in response
      res.json({
        message: 'Admin login successful',
        sessionData: req.session,  // full session object
        sessionID: req.sessionID,  // session key
        admin: req.session.admin
      });
  
      // Optional: log to backend console
      console.log('Session ID:', req.sessionID);
      console.log('Admin session object:', req.session);
  
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
  };
  
exports.logoutAdmin = (req, res) => {
  if (req.session.admin) {
    const sessionId = req.sessionID; // store session ID for logging
    req.session.destroy(err => {
      if (err) {
        console.error('Session destroy error:', err);
        return res.status(500).json({ error: 'Logout failed' });
      }

      res.clearCookie('connect.sid'); // clear cookie in browser
      console.log(`Admin session ${sessionId} destroyed successfully`);
      res.json({ message: 'Admin logged out' });
    });
  } else {
    res.status(400).json({ error: 'No active session' });
  }
};
