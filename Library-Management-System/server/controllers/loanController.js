const Book = require('../models/Book');
const Loan = require('../models/Loan');

const MAX_LOANS = 3;
const LOAN_DAYS = 14;

async function getMyLoans(req, res) {
  res.json(await Loan.find({ user: req.user._id }).sort({ returned: 1, createdAt: -1 }));
}

async function getActiveLoans(req, res) {
  res.json(await Loan.find({ returned: false }).sort({ dueAt: 1 }).populate('user', 'name email'));
}

async function issueBook(req, res) {
  if (await Loan.countDocuments({ user: req.user._id, returned: false }) >= MAX_LOANS) {
    return res.status(409).json({ message: `You can hold ${MAX_LOANS} books at a time. Return one first.` });
  }

  // Checking and reducing the count in one step stops two students from taking the last copy
  const book = await Book.findOneAndUpdate(
    { _id: req.body?.bookId, availableCopies: { $gt: 0 } },
    { $inc: { availableCopies: -1 } }
  );
  if (!book) return res.status(409).json({ message: 'No copy of this book is available' });

  try {
    const dueAt = new Date(Date.now() + LOAN_DAYS * 24 * 60 * 60 * 1000);
    const loan = await Loan.create({ user: req.user._id, book: book._id, bookTitle: book.title, dueAt });
    res.status(201).json(loan);
  } catch (err) {
    // The loan was not saved, so put the copy back
    await Book.updateOne({ _id: book._id }, { $inc: { availableCopies: 1 } });
    if (err.code !== 11000) throw err;
    res.status(409).json({ message: 'You already have this book' });
  }
}

async function returnBook(req, res) {
  const filter = { _id: req.params.id, returned: false };
  // Students can return only their own books
  if (req.user.role !== 'librarian') filter.user = req.user._id;

  const loan = await Loan.findOneAndUpdate(
    filter,
    { returned: true, returnedAt: new Date() },
    { returnDocument: 'after' }
  );
  if (!loan) return res.status(404).json({ message: 'No issued book found' });
  await Book.updateOne({ _id: loan.book }, { $inc: { availableCopies: 1 } });
  res.json(loan);
}

module.exports = { getMyLoans, getActiveLoans, issueBook, returnBook };
