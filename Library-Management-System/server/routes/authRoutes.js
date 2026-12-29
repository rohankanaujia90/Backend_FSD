const express = require('express');
const { rateLimit } = require('express-rate-limit');
const auth = require('../controllers/authController');

const router = express.Router();

// Slows down password guessing. Only failed attempts count, so students on the
// same college network do not block each other.
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many attempts. Try again after 15 minutes.' }
});

router.post('/register', limiter, auth.register);
router.post('/login', limiter, auth.login);
router.post('/logout', auth.logout);
router.get('/me', auth.me);

module.exports = router;
