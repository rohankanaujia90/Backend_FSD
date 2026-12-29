import { useEffect, useState } from 'react';
import BookForm from './BookForm.jsx';
import { getBooks, getMyLoans, createBook, updateBook, deleteBook, issueBook } from '../api.js';

function Books({ user, run }) {
  const [books, setBooks] = useState(null);
  const [heldIds, setHeldIds] = useState([]);
  const [query, setQuery] = useState({ search: '', available: false });
  const [refresh, setRefresh] = useState(0);
  // null: form closed, {}: new book, a book: editing it
  const [editing, setEditing] = useState(null);
  const isLibrarian = user.role === 'librarian';

  useEffect(() => {
    let ignore = false;
    // Wait briefly so that typing does not send a request for every key
    const timer = setTimeout(() => run(async () => {
      const [list, loans] = await Promise.all([getBooks(query), getMyLoans()]);
      if (ignore) return;
      setBooks(list);
      setHeldIds(loans.filter(loan => !loan.returned).map(loan => loan.book));
    }), 200);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [query, refresh, run]);

  // Makes a change and reloads the list, so the copy counts stay correct
  const change = async (action, message) => {
    const done = await run(action, message);
    setRefresh(n => n + 1);
    return done;
  };

  const handleSave = async form => {
    const saved = await change(
      () => (editing._id ? updateBook(editing._id, form) : createBook(form)),
      editing._id ? 'Book updated' : 'Book added'
    );
    if (saved) setEditing(null);
  };

  const handleDelete = book => {
    if (window.confirm(`Delete "${book.title}"?`)) change(() => deleteBook(book._id), 'Book deleted');
  };

  return (
    <section>
      <div className="toolbar">
        <input
          type="search"
          placeholder="Search by title, author or category"
          aria-label="Search books"
          value={query.search}
          onChange={e => setQuery({ ...query, search: e.target.value })}
        />
        <label className="check">
          <input
            type="checkbox"
            checked={query.available}
            onChange={e => setQuery({ ...query, available: e.target.checked })}
          />
          Available only
        </label>
        {isLibrarian && <button onClick={() => setEditing({})}>Add a book</button>}
      </div>

      {editing && (
        <BookForm
          key={editing._id ?? 'new'}
          book={editing._id ? editing : null}
          onSave={handleSave}
          onCancel={() => setEditing(null)}
        />
      )}

      {books?.length === 0 && <p>No books found.</p>}
      <ul>
        {books?.map(book => {
          const held = heldIds.includes(book._id);
          return (
            <li key={book._id} className="row">
              <div className="row-text">
                <strong>{book.title}</strong>
                <span>{book.author}, {book.category}</span>
              </div>
              <span className={book.availableCopies ? 'copies' : 'copies none'}>
                {book.availableCopies} of {book.totalCopies} available
              </span>
              <div className="actions">
                <button
                  disabled={held || !book.availableCopies}
                  onClick={() => change(() => issueBook(book._id), `"${book.title}" issued for 14 days`)}
                >
                  {held ? 'Issued to you' : 'Issue'}
                </button>
                {isLibrarian && (
                  <>
                    <button className="plain" onClick={() => setEditing(book)}>Edit</button>
                    <button className="plain danger" onClick={() => handleDelete(book)}>Delete</button>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default Books;
