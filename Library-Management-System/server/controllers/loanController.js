const Book = require('../models/Book');
const Loan = require('../models/Loan');

const MAX_LOANS = 3;
const LOAN_DAYS = 14;

// Issued books first, starting with the earliest return date
async function getLoans(req, res) {
  res.json(await Loan.find().sort({ returned: 1, dueAt: 1 }));
}

async function issueBook(req, res) {
  const { bookId, studentName, rollNumber } = req.body ?? {};
  const loan = new Loan({ studentName, rollNumber });
  await loan.validate(['studentName', 'rollNumber']);

  if (await Loan.countDocuments({ rollNumber: loan.rollNumber, returned: false }) >= MAX_LOANS) {
    return res.status(409).json({ message: `A student can hold ${MAX_LOANS} books at a time. Return one first.` });
  }

  // Checking and reducing the count in one step stops two students from taking the last copy
  const book = await Book.findOneAndUpdate(
    { _id: bookId, availableCopies: { $gt: 0 } },
    { $inc: { availableCopies: -1 } }
  );
  if (!book) return res.status(409).json({ message: 'No copy of this book is available' });

  try {
    const dueAt = new Date(Date.now() + LOAN_DAYS * 24 * 60 * 60 * 1000);
    await loan.set({ book: book._id, bookTitle: book.title, dueAt }).save();
    res.status(201).json(loan);
  } catch (err) {
    // The loan was not saved, so put the copy back
    await Book.updateOne({ _id: book._id }, { $inc: { availableCopies: 1 } });
    if (err.code !== 11000) throw err;
    res.status(409).json({ message: 'This student already has this book' });
  }
}

async function returnBook(req, res) {
  const loan = await Loan.findOneAndUpdate(
    { _id: req.params.id, returned: false },
    { returned: true, returnedAt: new Date() },
    { returnDocument: 'after' }
  );
  if (!loan) return res.status(404).json({ message: 'No issued book found' });
  await Book.updateOne({ _id: loan.book }, { $inc: { availableCopies: 1 } });
  res.json(loan);
}

module.exports = { getLoans, issueBook, returnBook };
