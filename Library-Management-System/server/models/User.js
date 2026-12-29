const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 80 },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true,
    maxlength: 120,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address']
  },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['student', 'librarian'], default: 'student' }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
