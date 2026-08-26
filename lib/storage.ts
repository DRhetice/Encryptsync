export interface VaultItem {
  id: string;
  name: string;
  key: string;
  offsetLetter: string;
  icon: string;
  createdAt: number;
}

// L'état "actif" (petites valeurs lues de façon synchrone à l'hydratation) reste en localStorage.
// La liste des vaults est stockée dans IndexedDB — voir lib/vaultStore.ts.
const ACTIVE_KEY = 'cryptosync_active_key';
const ACTIVE_LETTER = 'cryptosync_active_letter';
const ACTIVE_VAULT_ID = 'cryptosync_active_vault_id';

function safeGetItem(storageKey: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

function safeSetItem(storageKey: string, value: string): void {
  try {
    localStorage.setItem(storageKey, value);
  } catch {
    // quota dépassé ou stockage bloqué (navigation privée) — ignoré silencieusement
  }
}

export function getActiveKey(): string | null {
  return safeGetItem(ACTIVE_KEY);
}

export function setActiveKey(key: string): void {
  safeSetItem(ACTIVE_KEY, key);
}

export function getActiveLetter(): string {
  return safeGetItem(ACTIVE_LETTER) || 'A';
}

export function setActiveLetter(letter: string): void {
  safeSetItem(ACTIVE_LETTER, letter);
}

export function getActiveVaultId(): string | null {
  return safeGetItem(ACTIVE_VAULT_ID);
}

export function setActiveVaultId(id: string): void {
  safeSetItem(ACTIVE_VAULT_ID, id);
}

export function clearActiveVaultId(): void {
  try {
    localStorage.removeItem(ACTIVE_VAULT_ID);
  } catch {
    // ignoré
  }
}
