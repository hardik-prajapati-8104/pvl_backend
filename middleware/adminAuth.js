const adminAuth = (req, res, next) => {
    if (req.session && req.session.admin) {
      req.user = req.session.admin;
      next();
    } else {
      res.status(401).json({ error: 'Unauthorized. Admin login required.' });
    }
  };
  
  module.exports = adminAuth;
  