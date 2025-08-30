const session = require('express-session');

const sessionMiddleware = session({
  secret: process.env.SESSION_SECRET || 'secret123',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 } // 1 hour
});

module.exports = sessionMiddleware;
