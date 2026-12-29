const Book = require('../models/Book');

const FIELDS = ['title', 'author', 'category', 'totalCopies'];

function pickFields(body = {}) {
  return Object.fromEntries(FIELDS.filter(f => body[f] !== undefined).map(f => [f, body[f]]));
}

// Builds the MongoDB filter from the query string
function buildFilter({ search, available }) {
  const filter = {};
  if (available === 'true') filter.availableCopies = { $gt: 0 };
  if (typeof search === 'string' && search.trim()) {
    // Escape special characters so the text is matched as typed
    const pattern = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: pattern }, { author: pattern }, { category: pattern }];
  }
  return filter;
}

async function getBooks(req, res) {
  res.json(await Book.find(buildFilter(req.query)).sort({ title: 1 }));
}

async function createBook(req, res) {
  const fields = pickFields(req.body);
  res.status(201).json(await Book.create({ ...fields, availableCopies: fields.totalCopies ?? 0 }));
}

async function updateBook(req, res) {
  const book = await Book.findById(req.params.id);
  if (!book) return res.status(404).json({ message: 'Book not found' });

  const oldTotal = book.totalCopies;
  book.set(pickFields(req.body));
  await book.validate();
  const added = book.totalCopies - oldTotal;

  // The filter makes this fail if copies were issued or changed in the meantime
  const updated = await Book.findOneAndUpdate(
    { _id: book._id, totalCopies: oldTotal, availableCopies: { $gte: -added } },
    {
      $set: { title: book.title, author: book.author, category: book.category },
      $inc: { totalCopies: added, availableCopies: added }
    },
    { returnDocument: 'after' }
  );
  if (!updated) {
    return res.status(409).json({ message: 'Total copies cannot be less than the copies already issued' });
  }
  res.json(updated);
}

async function deleteBook(req, res) {
  const deleted = await Book.findOneAndDelete({
    _id: req.params.id,
    $expr: { $eq: ['$availableCopies', '$totalCopies'] }
  });
  if (deleted) return res.json({ message: 'Book deleted' });
  if (await Book.exists({ _id: req.params.id })) {
    return res.status(409).json({ message: 'This book is issued to a student. Delete it after it is returned.' });
  }
  res.status(404).json({ message: 'Book not found' });
}

module.exports = { pickFields, buildFilter, getBooks, createBook, updateBook, deleteBook };
