export interface VaultItem {
  id: string;
  name: string;
  key: string;
  offsetLetter: string;
  icon: string;
  createdAt: number;
}

const VAULTS_KEY = 'cryptosync_vaults';
const ACTIVE_KEY = 'cryptosync_active_key';
const ACTIVE_LETTER = 'cryptosync_active_letter';
const ACTIVE_VAULT_ID = 'cryptosync_active_vault_id';

export function getVaults(): VaultItem[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(VAULTS_KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveVault(vault: VaultItem): void {
  const vaults = getVaults();
  const idx = vaults.findIndex(v => v.id === vault.id);
  if (idx >= 0) vaults[idx] = vault;
  else vaults.push(vault);
  localStorage.setItem(VAULTS_KEY, JSON.stringify(vaults));
}

export function deleteVault(id: string): void {
  const vaults = getVaults().filter(v => v.id !== id);
  localStorage.setItem(VAULTS_KEY, JSON.stringify(vaults));
}

export function getActiveKey(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(ACTIVE_KEY);
}

export function setActiveKey(key: string): void {
  localStorage.setItem(ACTIVE_KEY, key);
}

export function getActiveLetter(): string {
  if (typeof window === 'undefined') return 'A';
  return localStorage.getItem(ACTIVE_LETTER) || 'A';
}

export function setActiveLetter(letter: string): void {
  localStorage.setItem(ACTIVE_LETTER, letter);
}

export function getActiveVaultId(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(ACTIVE_VAULT_ID);
}

export function setActiveVaultId(id: string): void {
  localStorage.setItem(ACTIVE_VAULT_ID, id);
}

export function clearActiveVaultId(): void {
  localStorage.removeItem(ACTIVE_VAULT_ID);
}
