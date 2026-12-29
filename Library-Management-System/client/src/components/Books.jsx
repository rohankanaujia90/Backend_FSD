import { useEffect, useState } from 'react';
import BookForm from './BookForm.jsx';
import IssueForm from './IssueForm.jsx';
import { getBooks, createBook, updateBook, deleteBook, issueBook } from '../api.js';

function Books({ run }) {
  const [books, setBooks] = useState(null);
  const [query, setQuery] = useState({ search: '', available: false });
  const [refresh, setRefresh] = useState(0);
  // null: form closed, {}: new book, a book: editing it
  const [editing, setEditing] = useState(null);
  const [issuing, setIssuing] = useState(null);

  useEffect(() => {
    let ignore = false;
    // Wait briefly so that typing does not send a request for every key
    const timer = setTimeout(() => run(async () => {
      const list = await getBooks(query);
      if (!ignore) setBooks(list);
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

  const handleIssue = async student => {
    const issued = await change(
      () => issueBook({ ...student, bookId: issuing._id }),
      `"${issuing.title}" issued to ${student.studentName} for 14 days`
    );
    if (issued) setIssuing(null);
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
        <button onClick={() => { setIssuing(null); setEditing({}); }}>Add a book</button>
      </div>

      {editing && (
        <BookForm
          key={editing._id ?? 'new'}
          book={editing._id ? editing : null}
          onSave={handleSave}
          onCancel={() => setEditing(null)}
        />
      )}

      {issuing && (
        <IssueForm key={issuing._id} book={issuing} onIssue={handleIssue} onCancel={() => setIssuing(null)} />
      )}

      {books?.length === 0 && <p>No books found.</p>}
      <ul>
        {books?.map(book => (
          <li key={book._id} className="row">
            <div className="row-text">
              <strong>{book.title}</strong>
              <span>{book.author}, {book.category}</span>
            </div>
            <span className={book.availableCopies ? 'copies' : 'copies none'}>
              {book.availableCopies} of {book.totalCopies} available
            </span>
            <div className="actions">
              <button disabled={!book.availableCopies} onClick={() => { setEditing(null); setIssuing(book); }}>Issue</button>
              <button className="plain" onClick={() => { setIssuing(null); setEditing(book); }}>Edit</button>
              <button className="plain danger" onClick={() => handleDelete(book)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Books;
