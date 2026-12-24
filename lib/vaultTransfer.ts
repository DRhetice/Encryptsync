import { decryptAes, encryptAes } from './aesEngine';
import type { VaultItem } from './storage';

// Sauvegarde portable de la liste des vaults : la charge utile est chiffrée en
// AES-256-GCM avec la phrase secrète de l'utilisateur (format CS1 de aesEngine).
// Le conteneur reste lisible (version, date, nombre) pour permettre un contrôle
// d'intégrité basique avant de déchiffrer.

export const VAULT_EXPORT_KIND = 'encryptsync-vault-export';
export const VAULT_EXPORT_VERSION = 1;
const DEFAULT_ICON = 'folder_special';

export class VaultTransferError extends Error {}

export interface VaultExportEnvelope {
  kind: string;
  version: number;
  exportedAt: string;
  count: number;
  payload: string;
}

// Reconstruction champ par champ : un export ne doit jamais réinjecter de
// propriétés inattendues dans IndexedDB, et une lettre de décalage invalide
// produirait un déchiffrement silencieusement faux → l'entrée est rejetée.
export function sanitizeVaultItem(value: unknown): VaultItem | null {
  if (!value || typeof value !== 'object') return null;
  const v = value as Record<string, unknown>;
  if (typeof v.id !== 'string' || v.id.trim() === '') return null;
  if (typeof v.name !== 'string' || v.name.trim() === '') return null;
  if (typeof v.key !== 'string' || v.key === '') return null;
  if (typeof v.offsetLetter !== 'string' || !/^[A-Za-z]$/.test(v.offsetLetter)) return null;
  const icon = typeof v.icon === 'string' && v.icon !== '' ? v.icon : DEFAULT_ICON;
  const createdAt =
    typeof v.createdAt === 'number' && Number.isFinite(v.createdAt) && v.createdAt > 0
      ? v.createdAt
      : Date.now();
  return {
    id: v.id,
    name: v.name,
    key: v.key,
    offsetLetter: v.offsetLetter.toUpperCase(),
    icon,
    createdAt,
  };
}

export async function exportVaults(vaults: VaultItem[], passphrase: string): Promise<string> {
  if (!Array.isArray(vaults) || vaults.length === 0) {
    throw new VaultTransferError('Aucun vault à exporter');
  }
  const clean: VaultItem[] = [];
  for (const vault of vaults) {
    const item = sanitizeVaultItem(vault);
    if (!item) throw new VaultTransferError('Un vault contient des données invalides — export annulé');
    clean.push(item);
  }
  const payload = await encryptAes(JSON.stringify({ vaults: clean }), passphrase);
  const envelope: VaultExportEnvelope = {
    kind: VAULT_EXPORT_KIND,
    version: VAULT_EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    count: clean.length,
    payload,
  };
  return JSON.stringify(envelope, null, 2);
}

export async function importVaults(serialized: string, passphrase: string): Promise<VaultItem[]> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(serialized);
  } catch {
    throw new VaultTransferError("Fichier d'export illisible (JSON invalide)");
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new VaultTransferError("Fichier d'export illisible (structure inattendue)");
  }
  const env = parsed as Partial<VaultExportEnvelope>;
  if (env.kind !== VAULT_EXPORT_KIND) {
    throw new VaultTransferError("Ce fichier n'est pas un export de vault Encryptsync");
  }
  if (typeof env.version !== 'number' || env.version < 1 || env.version > VAULT_EXPORT_VERSION) {
    throw new VaultTransferError('Version de fichier d\'export non prise en charge');
  }
  if (typeof env.payload !== 'string' || env.payload === '') {
    throw new VaultTransferError("Fichier d'export incomplet (données chiffrées manquantes)");
  }

  let plain: string;
  try {
    plain = await decryptAes(env.payload, passphrase);
  } catch {
    throw new VaultTransferError('Phrase secrète incorrecte ou fichier corrompu');
  }

  let decoded: unknown;
  try {
    decoded = JSON.parse(plain);
  } catch {
    throw new VaultTransferError('Contenu déchiffré illisible');
  }
  const list = (decoded as { vaults?: unknown } | null)?.vaults;
  if (!Array.isArray(list) || list.length === 0) {
    throw new VaultTransferError('Aucun vault dans cet export');
  }
  const vaults: VaultItem[] = [];
  for (const entry of list) {
    const item = sanitizeVaultItem(entry);
    if (!item) throw new VaultTransferError('Export invalide : une entrée vault est illisible');
    vaults.push(item);
  }
  return vaults;
}

// Fusion sans écrasement : un vault dont l'id existe déjà est ignoré.
export function mergeVaults(
  existing: VaultItem[],
  incoming: VaultItem[],
): { merged: VaultItem[]; added: number; skipped: number } {
  const known = new Set(existing.map(v => v.id));
  const added: VaultItem[] = [];
  let skipped = 0;
  for (const vault of incoming) {
    if (known.has(vault.id)) {
      skipped += 1;
      continue;
    }
    known.add(vault.id);
    added.push(vault);
  }
  return { merged: [...existing, ...added], added: added.length, skipped };
}
