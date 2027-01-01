import { DEFAULT_PORTFOLIO } from '../../shared/defaultPortfolio.js';

export const LOCAL_STORAGE_KEY = 'sik_portfolio_local_v1';

async function request(url, options = {}) {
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
    const cached = loadLocalPortfolio();
    return {
      portfolio: cached || structuredClone(DEFAULT_PORTFOLIO),
      updatedAt: null,
      backendConnected: false,
    };
  }
}

export function loadLocalPortfolio() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveLocalPortfolio(portfolio) {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(portfolio));
  return { portfolio, updatedAt: new Date().toISOString() };
}

export function clearLocalPortfolio() {
  localStorage.removeItem(LOCAL_STORAGE_KEY);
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

export async function uploadAssetRemote(file) {
  const formData = new FormData();
  formData.append('file', file);
  return request('/api/upload', {
    method: 'POST',
    body: formData,
  });
}

// Local-mode file reading helper (used only when backend is intentionally offline)
export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (file.size > 3 * 1024 * 1024) {
      reject(new Error('In offline local mode, files must be under 3 MB. Start the backend server for up to 15 MB uploads.'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () =>
      resolve({
        url: String(reader.result),
        fileName: file.name,
        mimeType: file.type,
        size: file.size,
      });
    reader.onerror = () => reject(new Error('Failed to read file locally.'));
    reader.readAsDataURL(file);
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
