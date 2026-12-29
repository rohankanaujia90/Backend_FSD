import { useState } from 'react';
import { login, register } from '../api.js';

function AuthForm({ onLogin }) {
  const [isNew, setIsNew] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { user } = await (isNew ? register(form) : login(form));
      onLogin(user);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <main className="auth">
      <h1>College Library</h1>
      <p>Find books, issue them and keep track of return dates.</p>
      <form className="panel" onSubmit={handleSubmit}>
        <h2>{isNew ? 'Create account' : 'Log in'}</h2>
        {error && <p className="error" role="alert">{error}</p>}
        {isNew && (
          <label>Name
            <input name="name" value={form.name} onChange={handleChange} maxLength={80} autoComplete="name" required />
          </label>
        )}
        <label>Email
          <input type="email" name="email" value={form.email} onChange={handleChange} autoComplete="email" required />
        </label>
        <label>Password
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            minLength={isNew ? 8 : undefined}
            autoComplete={isNew ? 'new-password' : 'current-password'}
            required
          />
        </label>
        {isNew && <small>Use at least 8 characters.</small>}
        <button type="submit" disabled={busy}>{isNew ? 'Create account' : 'Log in'}</button>
        <button type="button" className="link" onClick={() => { setIsNew(!isNew); setError(''); }}>
          {isNew ? 'I already have an account' : 'Create a new account'}
        </button>
      </form>
    </main>
  );
}

export default AuthForm;
