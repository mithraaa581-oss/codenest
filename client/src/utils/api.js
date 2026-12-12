// api: one small helper for every call to the CodeNest server.
//
//   const { user } = await api('/api/auth/me');
//   await api('/api/me/data', { method: 'PUT', body: { data } });
//
// It adds the login token, turns the body into JSON, and throws an Error with a friendly
// message when something goes wrong, so pages can simply show `err.message`.
import { API_URL } from '../config.js';
import { authStore } from './authStore.js';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status; // 0 means "could not reach the server at all"
  }
}

export async function api(path, { method = 'GET', body, keepalive = false } = {}) {
  const token = authStore.get()?.token;
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      keepalive,
    });
  } catch {
    throw new ApiError('Could not reach the CodeNest server. Check your internet connection and try again.', 0);
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    // 401 on a request that carried a token: the session ended (expired, or logged out elsewhere).
    if (response.status === 401 && token && authStore.get()?.token === token) authStore.set(null);
    throw new ApiError(data.error || `The server answered with an error (${response.status}).`, response.status);
  }
  return data;
}
