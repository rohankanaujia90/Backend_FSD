const test = require('node:test');
const assert = require('node:assert/strict');
const Book = require('../models/Book');
const Loan = require('../models/Loan');
const { pickFields, buildFilter } = require('../controllers/bookController');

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

test('issuing needs a student name and roll number', async () => {
  const fields = ['studentName', 'rollNumber'];
  const loan = new Loan({ studentName: ' Asha ', rollNumber: ' cs101 ' });
  await loan.validate(fields);
  assert.equal(loan.studentName, 'Asha');
  assert.equal(loan.rollNumber, 'CS101');
  await assert.rejects(new Loan({ studentName: ' ', rollNumber: 'CS101' }).validate(fields));
  await assert.rejects(new Loan({ studentName: 'Asha' }).validate(fields));
});
