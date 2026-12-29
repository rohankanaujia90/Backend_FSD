async function request(path, method = 'GET', body) {
  const res = await fetch(`/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Could not reach the server');
  return data;
}

export const getBooks = params => request(`/books?${new URLSearchParams(params)}`);
export const createBook = book => request('/books', 'POST', book);
export const updateBook = (id, book) => request(`/books/${id}`, 'PUT', book);
export const deleteBook = id => request(`/books/${id}`, 'DELETE');

export const getLoans = () => request('/loans');
export const issueBook = loan => request('/loans', 'POST', loan);
export const returnBook = id => request(`/loans/${id}/return`, 'PUT');
