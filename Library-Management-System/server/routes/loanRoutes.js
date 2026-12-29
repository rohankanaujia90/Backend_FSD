const express = require('express');
const loans = require('../controllers/loanController');
const { requireLibrarian } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireLibrarian, loans.getActiveLoans);
router.get('/mine', loans.getMyLoans);
router.post('/', loans.issueBook);
router.put('/:id/return', loans.returnBook);

module.exports = router;
