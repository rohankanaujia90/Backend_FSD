const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { startSession, endSession } = require('../middleware/auth');

const publicUser = user => ({ id: user.id, name: user.name, email: user.email, role: user.role });

// Compared against when the email is unknown, so both cases take the same time
const dummyHash = bcrypt.hashSync('no such user', 10);

function passwordProblem(password) {
  if (typeof password !== 'string' || password.length < 8) return 'Password must have at least 8 characters';
  // bcrypt ignores everything after 72 bytes
  if (Buffer.byteLength(password) > 72) return 'Password is too long';
  return null;
}

async function register(req, res) {
  const { name, email, password } = req.body || {};
  const problem = passwordProblem(password);
  if (problem) return res.status(400).json({ message: problem });

  try {
    // The role is never taken from the request
    const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 10) });
    startSession(res, user);
    res.status(201).json({ user: publicUser(user) });
  } catch (err) {
    if (err.code !== 11000) throw err;
    res.status(409).json({ message: 'An account with this email already exists' });
  }
}

async function login(req, res) {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Email and password are required' });
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
  const matches = await bcrypt.compare(password, user?.passwordHash ?? dummyHash);
  if (!user || !matches) return res.status(401).json({ message: 'Wrong email or password' });
  startSession(res, user);
  res.json({ user: publicUser(user) });
}

function logout(req, res) {
  endSession(res);
  res.json({ message: 'Logged out' });
}

function me(req, res) {
  res.json({ user: req.user && publicUser(req.user) });
}

module.exports = { passwordProblem, register, login, logout, me };
