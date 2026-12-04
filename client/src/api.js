const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api')
  .replace(/\/+$/, '');

async function request(path, { token, body, ...options } = {}) {
  const headers = new Headers(options.headers || {});
  if (body !== undefined) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  const payload = text ? JSON.parse(text) : {};

  if (!response.ok) {
    const error = new Error(payload.message || 'Request failed. Please try again.');
    error.status = response.status;
    throw error;
  }
  return payload;
}

export const api = {
  register: (body) => request('/auth/register', { method: 'POST', body }),
  login: (body) => request('/auth/login', { method: 'POST', body }),
  getCustomers: (token) => request('/customer', { token }),
  createCustomer: (token, body) => request('/customer', { method: 'POST', token, body }),
  updateCustomer: (token, id, body) => request(`/customer/${id}`, { method: 'PATCH', token, body }),
  deleteCustomer: (token, id) => request(`/customer/${id}`, { method: 'DELETE', token }),
};
