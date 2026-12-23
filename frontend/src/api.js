// The frontend talks only to our backend API, never to the database.
const BASE = `${(import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '')}/api/expenses`;

async function request(path = '', { body, ...options } = {}) {
  let response;
  try {
    response = await fetch(BASE + path, {
      ...options,
      signal: AbortSignal.timeout(15_000),
      ...(body && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    });
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.');
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    throw Object.assign(new Error(data?.message || `The server returned an error (${response.status}).`), {
      status: response.status,
    });
  }
  return data;
}

export const api = {
  list: () => request(),
  create: (body) => request('', { method: 'POST', body }),
  update: (id, body) => request(`/${id}`, { method: 'PUT', body }),
  remove: (id) => request(`/${id}`, { method: 'DELETE' }),
};
