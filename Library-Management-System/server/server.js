const path = require('path');
const { MONGO_URI, PORT, isProduction } = require('./config');
const express = require('express');
const mongoose = require('mongoose');
const { rateLimit } = require('express-rate-limit');
const errorHandler = require('./middleware/errorHandler');

const app = express();
// Render puts one proxy in front of the app; this gives the visitor's real IP address
if (isProduction) app.set('trust proxy', 1);

app.use(express.json());

app.get('/api/health', (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({ status: connected ? 'ok' : 'database disconnected' });
});

// The site is open to everyone, so limit how many changes one address can make
app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  skip: req => req.method === 'GET',
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many changes. Try again after 15 minutes.' }
}));
app.use('/api/books', require('./routes/bookRoutes'));
app.use('/api/loans', require('./routes/loanRoutes'));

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
