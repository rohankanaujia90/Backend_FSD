import { useCallback, useEffect, useState } from 'react';
import AuthForm from './components/AuthForm.jsx';
import Books from './components/Books.jsx';
import Loans from './components/Loans.jsx';
import { getMe, logout } from './api.js';

function App() {
  // undefined: still checking, null: logged out
  const [user, setUser] = useState(undefined);
  const [tab, setTab] = useState('books');
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    getMe().then(data => setUser(data.user)).catch(() => setUser(null));
  }, []);

  // Runs an API call and shows its result. Returns true on success.
  const run = useCallback(async (action, message) => {
    try {
      await action();
      if (message) setNotice({ text: message });
      return true;
    } catch (err) {
      setNotice({ text: err.message, isError: true });
      return false;
    }
  }, []);

  const openTab = name => {
    setTab(name);
    setNotice(null);
  };

  const handleLogout = async () => {
    if (await run(logout)) {
      setUser(null);
      openTab('books');
    }
  };

  if (user === undefined) return <p className="loading">Loading...</p>;
  if (!user) return <AuthForm onLogin={setUser} />;

  const tabs = [['books', 'Books'], ['mine', 'My books']];
  if (user.role === 'librarian') tabs.push(['issued', 'All issued books']);

  return (
    <>
      <header>
        <h1>College Library</h1>
        <span>{user.name}{user.role === 'librarian' && ' (librarian)'}</span>
        <button onClick={handleLogout}>Log out</button>
      </header>
      <main>
        <nav>
          {tabs.map(([name, label]) => (
            <button key={name} aria-current={tab === name ? 'page' : undefined} onClick={() => openTab(name)}>
              {label}
            </button>
          ))}
        </nav>
        {notice && <p className={notice.isError ? 'error' : 'success'} role="status">{notice.text}</p>}
        {tab === 'books' && <Books user={user} run={run} />}
        {tab === 'mine' && <Loans key="mine" run={run} />}
        {tab === 'issued' && <Loans key="issued" all run={run} />}
      </main>
    </>
  );
}

export default App;
