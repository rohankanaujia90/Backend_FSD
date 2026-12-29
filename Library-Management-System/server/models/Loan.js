const mongoose = require('mongoose');

const loanSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  // Kept here so the history still reads well after a book is deleted
  bookTitle: { type: String, required: true },
  dueAt: { type: Date, required: true },
  returned: { type: Boolean, default: false },
  returnedAt: Date
}, { timestamps: true });

// A student cannot hold two copies of the same book at once
loanSchema.index({ user: 1, book: 1 }, { unique: true, partialFilterExpression: { returned: false } });

module.exports = mongoose.model('Loan', loanSchema);
