export interface HistoryEntry {
  id: string;
  timestamp: number;
  mode: 'encrypt' | 'decrypt';
  protocol: string;
  inputPreview: string;
  outputPreview: string;
}

const STORAGE_KEY = 'cryptosync_history';
const MAX_ENTRIES = 50;

function safeGet(): HistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch { return []; }
}

function safeSet(entries: HistoryEntry[]) {
  if (typeof window === 'undefined') return;
  try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(entries)); } catch { /* quota */ }
}

export function getHistory(): HistoryEntry[] {
  return safeGet();
}

export function addHistory(entry: Omit<HistoryEntry, 'id' | 'timestamp'>): void {
  const entries = safeGet();
  entries.unshift({
    ...entry,
    id: crypto.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    timestamp: Date.now(),
  });
  safeSet(entries.slice(0, MAX_ENTRIES));
}

export function clearHistory(): void {
  if (typeof window === 'undefined') return;
  try { sessionStorage.removeItem(STORAGE_KEY); } catch { /* ignoré */ }
}
