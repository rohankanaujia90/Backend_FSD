process.env.MONGO_URI ||= 'mongodb://127.0.0.1:27017/unused';
process.env.JWT_SECRET ||= 'only-for-tests';

const test = require('node:test');
const assert = require('node:assert/strict');
const Book = require('../models/Book');
const User = require('../models/User');
const { pickFields, buildFilter } = require('../controllers/bookController');
const { passwordProblem } = require('../controllers/authController');
const { requireLibrarian } = require('../middleware/auth');

const book = { title: 'Node.js Basics', author: 'R. Sharma', category: 'Programming', totalCopies: 2, availableCopies: 2 };

test('book validation', async () => {
  await new Book(book).validate();
  for (const totalCopies of [0, 1.5, undefined]) {
    await assert.rejects(new Book({ ...book, totalCopies }).validate());
  }
});

test('available copies cannot be set by a request', () => {
  assert.deepEqual(pickFields({ title: 'A', availableCopies: 99, _id: '1' }), { title: 'A' });
});

test('search text is matched literally', () => {
  const { $or, availableCopies } = buildFilter({ search: 'c++', available: 'true' });
  assert.ok($or[0].title.test('Learn C++ Fast'));
  assert.deepEqual(availableCopies, { $gt: 0 });
  assert.deepEqual(buildFilter({ search: { $ne: '' } }), {});
});

test('new users are students and passwords are checked', () => {
  assert.equal(new User({ name: 'A', email: 'a@b.co' }).role, 'student');
  assert.ok(passwordProblem('short'));
  assert.ok(passwordProblem({ $ne: '' }));
  assert.ok(passwordProblem('a'.repeat(73)));
  assert.equal(passwordProblem('long enough'), null);
});

test('students cannot use librarian routes', () => {
  let status;
  const res = { status(code) { status = code; return this; }, json() {} };
  requireLibrarian({ user: { role: 'student' } }, res, () => assert.fail('should be blocked'));
  assert.equal(status, 403);
});
