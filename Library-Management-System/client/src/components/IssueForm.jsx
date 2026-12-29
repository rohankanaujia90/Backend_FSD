import { useState } from 'react';

function IssueForm({ book, onIssue, onCancel }) {
  const [form, setForm] = useState({ studentName: '', rollNumber: '' });

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = e => {
    e.preventDefault();
    onIssue(form);
  };

  return (
    <form className="panel book-form" onSubmit={handleSubmit}>
      <h2>Issue "{book.title}"</h2>
      <label>Student name
        <input name="studentName" value={form.studentName} onChange={handleChange} maxLength={80} autoFocus required />
      </label>
      <label>Roll number
        <input name="rollNumber" value={form.rollNumber} onChange={handleChange} maxLength={30} required />
      </label>
      <div className="actions">
        <button type="submit">Issue book</button>
        <button type="button" className="plain" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

export default IssueForm;
