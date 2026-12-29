const express = require('express');
const books = require('../controllers/bookController');

const router = express.Router();

router.get('/', books.getBooks);
router.post('/', books.createBook);
router.put('/:id', books.updateBook);
router.delete('/:id', books.deleteBook);

module.exports = router;
