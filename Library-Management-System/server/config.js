const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });

const { MONGO_URI, PORT = 5000, NODE_ENV } = process.env;

if (!MONGO_URI) {
  console.error('Set MONGO_URI. See .env.example.');
  process.exit(1);
}

module.exports = { MONGO_URI, PORT, isProduction: NODE_ENV === 'production' };
