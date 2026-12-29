const path = require('path');
const { MONGO_URI, PORT, isProduction } = require('./config');
const express = require('express');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const { loadUser, requireLogin } = require('./middleware/auth');
const errorHandler = require('./middleware/errorHandler');

const app = express();
// Render puts one proxy in front of the app; this gives the visitor's real IP address
if (isProduction) app.set('trust proxy', 1);

app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({ status: connected ? 'ok' : 'database disconnected' });
});
app.use('/api', loadUser);
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/books', requireLogin, require('./routes/bookRoutes'));
app.use('/api/loans', requireLogin, require('./routes/loanRoutes'));

// The same server also serves the built React app
app.use(express.static(path.join(__dirname, '..', 'client', 'dist')));
app.use(errorHandler);

async function start() {
  await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 10000 });
  // Wait for the unique indexes before accepting requests
  await Promise.all(Object.values(mongoose.models).map(model => model.init()));
  console.log('MongoDB connected');
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}

start().catch(err => {
  console.error('Could not start:', err.message);
  process.exit(1);
});
