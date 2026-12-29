// Gives an existing account the librarian role
// Run: npm run make-librarian -- someone@example.com
const { MONGO_URI } = require('./config');
const mongoose = require('mongoose');
const User = require('./models/User');

async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email) throw new Error('Add the email of a registered account');
  await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 10000 });
  const user = await User.findOneAndUpdate({ email }, { role: 'librarian' });
  if (!user) throw new Error(`No account found for ${email}. Register on the website first.`);
  console.log(`${user.name} is now a librarian`);
}

main()
  .catch(err => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
