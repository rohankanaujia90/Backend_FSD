const mongoose = require('mongoose');

const loanSchema = new mongoose.Schema({
  studentName: { type: String, required: [true, 'Student name is required'], trim: true, maxlength: 80 },
  // Uppercase, so "cs101" and "CS101" are the same student
  rollNumber: { type: String, required: [true, 'Roll number is required'], trim: true, uppercase: true, maxlength: 30 },
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  // Kept here so the history still reads well after a book is deleted
  bookTitle: { type: String, required: true },
  dueAt: { type: Date, required: true },
  returned: { type: Boolean, default: false },
  returnedAt: Date
}, { timestamps: true });

// A student cannot hold two copies of the same book at once
loanSchema.index({ rollNumber: 1, book: 1 }, { unique: true, partialFilterExpression: { returned: false } });

module.exports = mongoose.model('Loan', loanSchema);
