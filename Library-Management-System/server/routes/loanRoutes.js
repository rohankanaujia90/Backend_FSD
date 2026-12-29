const express = require('express');
const loans = require('../controllers/loanController');

const router = express.Router();

router.get('/', loans.getLoans);
router.post('/', loans.issueBook);
router.put('/:id/return', loans.returnBook);

module.exports = router;
