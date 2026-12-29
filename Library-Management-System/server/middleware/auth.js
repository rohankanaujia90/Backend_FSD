const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { JWT_SECRET, isProduction } = require('../config');

const WEEK = 7 * 24 * 60 * 60 * 1000;
// httpOnly keeps the token away from JavaScript; sameSite blocks other sites from using it
const cookieOptions = { httpOnly: true, sameSite: 'lax', secure: isProduction };

function startSession(res, user) {
  const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });
  res.cookie('token', token, { ...cookieOptions, maxAge: WEEK });
}

function endSession(res) {
  res.clearCookie('token', cookieOptions);
}

// Finds the logged-in user, if there is one
async function loadUser(req, res, next) {
  req.user = null;
  const token = req.cookies.token;
  if (token) {
    try {
      const { id } = jwt.verify(token, JWT_SECRET);
      req.user = await User.findById(id);
    } catch (err) {
      // An expired or changed token means "not logged in"
      if (!(err instanceof jwt.JsonWebTokenError)) throw err;
    }
  }
  next();
}

function requireLogin(req, res, next) {
  if (!req.user) return res.status(401).json({ message: 'Please log in' });
  next();
}

function requireLibrarian(req, res, next) {
  if (req.user?.role !== 'librarian') {
    return res.status(403).json({ message: 'Only a librarian can do this' });
  }
  next();
}

module.exports = { startSession, endSession, loadUser, requireLogin, requireLibrarian };
