const express = require('express');
const books = require('../controllers/bookController');
const { requireLibrarian } = require('../middleware/auth');

const router = express.Router();

router.get('/', books.getBooks);
router.post('/', requireLibrarian, books.createBook);
router.put('/:id', requireLibrarian, books.updateBook);
router.delete('/:id', requireLibrarian, books.deleteBook);

module.exports = router;
