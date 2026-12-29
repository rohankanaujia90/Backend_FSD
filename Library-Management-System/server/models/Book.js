const mongoose = require('mongoose');

const wholeNumber = { validator: Number.isInteger, message: 'Copies must be a whole number' };

const bookSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 150 },
  author: { type: String, required: [true, 'Author is required'], trim: true, maxlength: 100 },
  category: { type: String, required: [true, 'Category is required'], trim: true, maxlength: 50 },
  totalCopies: {
    type: Number,
    required: [true, 'Number of copies is required'],
    min: [1, 'There must be at least 1 copy'],
    max: 1000,
    validate: wholeNumber
  },
  availableCopies: { type: Number, required: true, min: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Book', bookSchema);
