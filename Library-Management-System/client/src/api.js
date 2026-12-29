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

export const getMe = () => request('/auth/me');
export const login = form => request('/auth/login', 'POST', form);
export const register = form => request('/auth/register', 'POST', form);
export const logout = () => request('/auth/logout', 'POST');

export const getBooks = params => request(`/books?${new URLSearchParams(params)}`);
export const createBook = book => request('/books', 'POST', book);
export const updateBook = (id, book) => request(`/books/${id}`, 'PUT', book);
export const deleteBook = id => request(`/books/${id}`, 'DELETE');

export const getMyLoans = () => request('/loans/mine');
export const getActiveLoans = () => request('/loans');
export const issueBook = bookId => request('/loans', 'POST', { bookId });
export const returnBook = id => request(`/loans/${id}/return`, 'PUT');
