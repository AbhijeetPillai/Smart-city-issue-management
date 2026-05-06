const BASE = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000/api';

function getToken() {
  try {
    const stored = JSON.parse(localStorage.getItem('civicpulse-auth') || '{}');
    return stored?.state?.token || null;
  } catch {
    return null;
  }
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = { ...(options.headers || {}) };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  // Don't set Content-Type for FormData (browser sets it with boundary)
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

// Auth
export const register = (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) });
export const login = (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) });
export const getMe = () => request('/auth/me');

// Issues
export const fetchIssues = () => request('/issues');
export const fetchMyIssues = () => request('/issues/mine');
export const fetchCategories = () => request('/categories');
export const submitIssue = (formData) => request('/issues', { method: 'POST', body: formData });
export const updateIssueStatus = (id, status) =>
  request(`/issues/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
export const upvoteIssue = (id) => request(`/issues/${id}/upvote`, { method: 'POST' });
export const deleteIssue = (id) => request(`/issues/${id}`, { method: 'DELETE' });

// Admin
export const fetchAllUsers = () => request('/admin/users');
export const updateUserRole = (id, role) =>
  request(`/admin/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) });
export const toggleUserActive = (id) => request(`/admin/users/${id}/toggle`, { method: 'PATCH' });
export const fetchAnalytics = () => request('/admin/analytics');
