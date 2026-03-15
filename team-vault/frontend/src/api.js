const BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
const get = () => localStorage.getItem('vault_token');

async function req(method, path, body) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(get() ? { Authorization: `Bearer ${get()}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  if (res.status === 401) {
    localStorage.removeItem('vault_token');
    window.location.reload();
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const api = {
  login:           (email, password)             => req('POST',   '/auth/login',       { email, password }),
  register:        (name, email, password, role) => req('POST',   '/auth/register',    { name, email, password, role }),
  createUser:       (name, email, password, role) => req('POST',   '/auth/create-user', { name, email, password, role }),
  me:              ()                            => req('GET',    '/auth/me'),
  getCredentials:  ()                            => req('GET',    '/credentials'),
  getCredential:   (id)                          => req('GET',    `/credentials/${id}`),
  addCredential:   (data)                        => req('POST',   '/credentials',      data),
  updateCredential:(id, data)                    => req('PUT',    `/credentials/${id}`, data),
  deleteCredential:(id)                          => req('DELETE', `/credentials/${id}`),
  getUsers:        ()                            => req('GET',    '/users'),
  updateRole:      (id, role)                    => req('PATCH',  `/users/${id}/role`, { role }),
  deleteUser:      (id)                          => req('DELETE', `/users/${id}`),
  getActivity:     ()                            => req('GET',    '/activity'),
  // Share functions
  shareCredential: (id, maxViews = 1, expiresHours = 24) => req('POST', `/credentials/${id}/share`, { maxViews, expiresHours }),
  getSharedCredential: (token)                   => req('GET',    `/credentials/shared/${token}`),
  getCredentialShares: (id)                       => req('GET',    `/credentials/${id}/shares`),
  deleteShare: (shareId)                          => req('DELETE', `/credentials/shares/${shareId}`),
};
