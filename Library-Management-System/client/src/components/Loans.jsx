import { useCallback, useEffect, useState } from 'react';
import { getLoans, returnBook } from '../api.js';

const formatDate = value =>
  new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

function Loans({ run }) {
  const [loans, setLoans] = useState(null);

  const load = useCallback(() => run(async () => setLoans(await getLoans())), [run]);

  useEffect(() => { load(); }, [load]);

  const handleReturn = async loan => {
    if (await run(() => returnBook(loan._id), `"${loan.bookTitle}" returned`)) load();
  };

  return (
    <section>
      {loans?.length === 0 && <p>No books have been issued yet.</p>}
      <ul>
        {loans?.map(loan => {
          const overdue = !loan.returned && new Date(loan.dueAt) < new Date();
          return (
            <li key={loan._id} className="row">
              <div className="row-text">
                <strong>{loan.bookTitle}</strong>
                <span>{loan.studentName}, {loan.rollNumber}</span>
                <span className={overdue ? 'overdue' : ''}>
                  {loan.returned
                    ? `Returned on ${formatDate(loan.returnedAt)}`
                    : `${overdue ? 'Overdue since' : 'Return by'} ${formatDate(loan.dueAt)}`}
                </span>
              </div>
              {!loan.returned && <button onClick={() => handleReturn(loan)}>Return</button>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default Loans;
