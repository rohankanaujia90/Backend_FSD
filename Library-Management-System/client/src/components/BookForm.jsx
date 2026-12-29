import { useState } from 'react';

function BookForm({ book, onSave, onCancel }) {
  const [form, setForm] = useState({
    title: book?.title ?? '',
    author: book?.author ?? '',
    category: book?.category ?? '',
    totalCopies: book?.totalCopies ?? 1
  });

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = e => {
    e.preventDefault();
    onSave({ ...form, totalCopies: Number(form.totalCopies) });
  };

  return (
    <form className="panel book-form" onSubmit={handleSubmit}>
      <h2>{book ? 'Edit book' : 'Add a book'}</h2>
      <label>Title
        <input name="title" value={form.title} onChange={handleChange} maxLength={150} required />
      </label>
      <label>Author
        <input name="author" value={form.author} onChange={handleChange} maxLength={100} required />
      </label>
      <label>Category
        <input name="category" value={form.category} onChange={handleChange} maxLength={50} required />
      </label>
      <label>Total copies
        <input type="number" name="totalCopies" min="1" max="1000" value={form.totalCopies} onChange={handleChange} required />
      </label>
      <div className="actions">
        <button type="submit">{book ? 'Save changes' : 'Add book'}</button>
        <button type="button" className="plain" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

export default BookForm;
