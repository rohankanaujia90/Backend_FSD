const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });

const { MONGO_URI, JWT_SECRET, PORT = 5000, NODE_ENV } = process.env;

if (!MONGO_URI || !JWT_SECRET) {
  console.error('Set MONGO_URI and JWT_SECRET. See .env.example.');
  process.exit(1);
}

module.exports = { MONGO_URI, JWT_SECRET, PORT, isProduction: NODE_ENV === 'production' };
