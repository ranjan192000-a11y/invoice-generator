/**
 * Document history storage.
 * - If VITE_HISTORY_API_URL is set (e.g. http://localhost:3001), uses MongoDB via the API.
 * - Otherwise uses localStorage.
 */

const STORAGE_KEY = 'business-doc-history';

const getApiBase = () => {
  try {
    const url = typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_HISTORY_API_URL;
    return url && String(url).trim() ? String(url).trim().replace(/\/$/, '') : '';
  } catch {
    return '';
  }
};

function genId() {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `id-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

// ——— localStorage ———
function readLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { invoice: [], agreement: [], timeline: [], leadsheet: [] };
    const parsed = JSON.parse(raw);
    return {
      invoice: Array.isArray(parsed.invoice) ? parsed.invoice : [],
      agreement: Array.isArray(parsed.agreement) ? parsed.agreement : [],
      timeline: Array.isArray(parsed.timeline) ? parsed.timeline : [],
      leadsheet: Array.isArray(parsed.leadsheet) ? parsed.leadsheet : [],
    };
  } catch {
    return { invoice: [], agreement: [], timeline: [], leadsheet: [] };
  }
}

function writeLocal(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('History save failed:', e);
  }
}

// ——— API (MongoDB) ———
async function apiFetch(path, options = {}) {
  const base = getApiBase();
  if (!base) throw new Error('No API URL');
  const url = `${base}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });
  if (!res.ok) {
    const err = new Error(res.statusText || 'API error');
    err.status = res.status;
    let body;
    try {
      body = await res.json();
    } catch {
      body = await res.text();
    }
    err.body = body;
    throw err;
  }
  if (res.status === 204) return null;
  return res.json();
}

// ——— Public API ———

export function isUsingMongo() {
  return !!getApiBase();
}

export function getHistory(docType) {
  const base = getApiBase();
  if (base) {
    return apiFetch(`/api/history/${docType}`).then((list) => {
      return Array.isArray(list) ? list : [];
    });
  }
  const state = readLocal();
  const list = state[docType] || [];
  return Promise.resolve(
    list.slice().sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt))
  );
}

export function saveToHistory(docType, payload) {
  const base = getApiBase();
  if (base) {
    return apiFetch(`/api/history/${docType}`, {
      method: 'POST',
      body: JSON.stringify({
        label: payload.label || `${docType} ${new Date().toLocaleDateString()}`,
        company: payload.company,
        data: payload.data,
        meta: payload.meta || null,
      }),
    });
  }
  const state = readLocal();
  const list = state[docType] || [];
  const entry = {
    id: genId(),
    savedAt: new Date().toISOString(),
    label: payload.label || `${docType} ${new Date().toLocaleDateString()}`,
    company: payload.company,
    data: payload.data,
    meta: payload.meta || null,
  };
  state[docType] = [entry, ...list].slice(0, 200);
  writeLocal(state);
  return Promise.resolve(entry);
}

export function deleteFromHistory(docType, id) {
  const base = getApiBase();
  if (base) {
    return apiFetch(`/api/history/${docType}/${id}`, { method: 'DELETE' });
  }
  const state = readLocal();
  const list = (state[docType] || []).filter((e) => e.id !== id);
  state[docType] = list;
  writeLocal(state);
  return Promise.resolve();
}

export function getHistoryEntry(docType, id) {
  const base = getApiBase();
  if (base) {
    return apiFetch(`/api/history/${docType}/${id}`);
  }
  const list = getHistory(docType);
  return Promise.resolve(list).then((arr) => arr.find((e) => e.id === id) || null);
}

export function updateHistoryEntry(docType, id, updates) {
  const base = getApiBase();
  if (base) {
    return apiFetch(`/api/history/${docType}/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  }
  const state = readLocal();
  const list = state[docType] || [];
  state[docType] = list.map((entry) =>
    entry.id === id ? { ...entry, ...updates } : entry
  );
  writeLocal(state);
  return Promise.resolve(state[docType].find((e) => e.id === id));
}
