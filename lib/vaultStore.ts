import type { VaultItem } from './storage';

const DB_NAME = 'cryptosync';
const DB_VERSION = 1;
const STORE_NAME = 'vaults';
const LEGACY_LOCALSTORAGE_KEY = 'cryptosync_vaults';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB indisponible'));
  });
}

let legacyMigrated = false;

// Importe une seule fois les vaults de l'ancien stockage localStorage vers IndexedDB
async function migrateLegacyVaults(): Promise<void> {
  if (legacyMigrated || typeof window === 'undefined') return;
  legacyMigrated = true;

  let legacy: VaultItem[];
  try {
    const raw = localStorage.getItem(LEGACY_LOCALSTORAGE_KEY);
    if (!raw) return;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.removeItem(LEGACY_LOCALSTORAGE_KEY);
      return;
    }
    legacy = parsed.filter(
      (item): item is VaultItem =>
        !!item && typeof item === 'object' && typeof (item as VaultItem).id === 'string',
    );
  } catch {
    return;
  }

  for (const item of legacy) await putVault(item);
  try {
    localStorage.removeItem(LEGACY_LOCALSTORAGE_KEY);
  } catch {
    // ignoré
  }
}

export async function loadVaults(): Promise<VaultItem[]> {
  if (typeof indexedDB === 'undefined') return [];
  await migrateLegacyVaults();
  try {
    const db = await openDb();
    return await new Promise<VaultItem[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () =>
        resolve(((req.result ?? []) as VaultItem[]).slice().sort((a, b) => a.createdAt - b.createdAt));
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function putVault(vault: VaultItem): Promise<boolean> {
  if (typeof indexedDB === 'undefined') return false;
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(vault);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
    return true;
  } catch {
    return false;
  }
}

export async function removeVault(id: string): Promise<boolean> {
  if (typeof indexedDB === 'undefined') return false;
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
    return true;
  } catch {
    return false;
  }
}
