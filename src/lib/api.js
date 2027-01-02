import { DEFAULT_PORTFOLIO } from '../../shared/defaultPortfolio.js';

// Optional external API origin for split-origin deployments (defaults to same-origin /api)
const API_BASE = (import.meta.env?.VITE_API_BASE_URL || '').replace(/\/$/, '');

export function resolveAssetUrl(url) {
  if (!url) return '';
  if (url.startsWith('/uploads/') && API_BASE) {
    return `${API_BASE}${url}`;
  }
  return url;
}

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const res = await fetch(url, {
    credentials: 'include',
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(options.headers || {}),
    },
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : null;

  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export async function checkBackendHealth() {
  try {
    const data = await request('/api/health', { method: 'GET' });
    return Boolean(data?.ok);
  } catch {
    return false;
  }
}

export async function fetchPortfolio() {
  try {
    const data = await request('/api/portfolio', { method: 'GET' });
    return {
      portfolio: data.portfolio,
      updatedAt: data.updatedAt,
      backendConnected: true,
    };
  } catch {
    return {
      portfolio: structuredClone(DEFAULT_PORTFOLIO),
      updatedAt: null,
      backendConnected: false,
    };
  }
}

export async function savePortfolioRemote(portfolio) {
  return request('/api/portfolio', {
    method: 'PUT',
    body: JSON.stringify({ portfolio }),
  });
}

export async function resetPortfolioRemote() {
  return request('/api/portfolio/reset', {
    method: 'POST',
  });
}

export async function updateProfileRemote(profile, about) {
  return request('/api/profile', {
    method: 'PUT',
    body: JSON.stringify({ profile, about }),
  });
}

export async function updateSocialRemote(social) {
  return request('/api/social', {
    method: 'PUT',
    body: JSON.stringify({ social }),
  });
}

export async function updateThemeRemote(theme) {
  return request('/api/theme', {
    method: 'PUT',
    body: JSON.stringify({ theme }),
  });
}

export async function createResourceItem(resource, payload) {
  return request(`/api/${resource}`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateResourceItem(resource, id, payload) {
  return request(`/api/${resource}/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteResourceItem(resource, id) {
  return request(`/api/${resource}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function reorderProjectsRemote(orderedIds) {
  return request('/api/projects/reorder', {
    method: 'PUT',
    body: JSON.stringify({ orderedIds }),
  });
}

export async function reorderSkillsRemote(orderedIds) {
  return request('/api/skills/reorder', {
    method: 'PUT',
    body: JSON.stringify({ orderedIds }),
  });
}

export async function reorderCertificationsRemote(orderedIds) {
  return request('/api/certifications/reorder', {
    method: 'PUT',
    body: JSON.stringify({ orderedIds }),
  });
}

export async function uploadAssetRemote(file) {
  const formData = new FormData();
  formData.append('file', file);
  return request('/api/upload', {
    method: 'POST',
    body: formData,
  });
}

export async function deleteAssetRemote(url) {
  return request('/api/upload', {
    method: 'DELETE',
    body: JSON.stringify({ url }),
  });
}

export async function getAuthStatus() {
  return request('/api/auth/status', { method: 'GET' });
}

export async function setupAdminAccount(username, password) {
  return request('/api/auth/setup', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}

export async function loginAdmin(username, password) {
  return request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}

export async function logoutAdmin() {
  return request('/api/auth/logout', { method: 'POST' });
}

export async function changeAdminPassword(currentPassword, newPassword) {
  return request('/api/auth/change-password', {
    method: 'POST',
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

export async function submitContactMessage(payload) {
  return request('/api/contact', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchContactMessages() {
  return request('/api/messages', { method: 'GET' });
}

export async function setMessageReadStatus(id, isRead) {
  return request(`/api/messages/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ isRead }),
  });
}

export async function deleteContactMessage(id) {
  return request(`/api/messages/${id}`, {
    method: 'DELETE',
  });
}
