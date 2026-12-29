import { useCallback, useState } from 'react';
import Books from './components/Books.jsx';
import Loans from './components/Loans.jsx';

const TABS = [['books', 'Books'], ['issued', 'Issued books']];

function App() {
  const [tab, setTab] = useState('books');
  const [notice, setNotice] = useState(null);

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

  return (
    <>
      <header>
        <h1>College Library</h1>
      </header>
      <main>
        <nav>
          {TABS.map(([name, label]) => (
            <button key={name} aria-current={tab === name ? 'page' : undefined} onClick={() => openTab(name)}>
              {label}
            </button>
          ))}
        </nav>
        {notice && <p className={notice.isError ? 'error' : 'success'} role="status">{notice.text}</p>}
        {tab === 'books' ? <Books run={run} /> : <Loans run={run} />}
      </main>
    </>
  );
}

export default App;
