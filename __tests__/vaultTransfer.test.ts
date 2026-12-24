import { webcrypto } from 'node:crypto';
import {
  exportVaults,
  importVaults,
  mergeVaults,
  sanitizeVaultItem,
  VaultTransferError,
  VAULT_EXPORT_KIND,
} from '@/lib/vaultTransfer';
import { AesPassphraseError } from '@/lib/aesEngine';
import type { VaultItem } from '@/lib/storage';

// jsdom n'expose pas crypto.subtle — branche le webcrypto de Node si absent
if (!(globalThis.crypto as Crypto | undefined)?.subtle) {
  Object.defineProperty(globalThis, 'crypto', {
    value: webcrypto as unknown as Crypto,
    configurable: true,
  });
}

const PASSPHRASE = 'phrase secrète partagée';

const VAULTS: VaultItem[] = [
  { id: 'v1', name: 'Famille', key: 'K7M2', offsetLetter: 'A', icon: 'favorite', createdAt: 1_700_000_000_000 },
  { id: 'v2', name: 'Travail', key: 'QX9', offsetLetter: 'D', icon: 'work', createdAt: 1_700_000_001_000 },
];

function editEnvelope(raw: string, patch: Record<string, unknown>): string {
  return JSON.stringify({ ...JSON.parse(raw), ...patch });
}

describe('vaultTransfer — export/import chiffré', () => {
  it('exporte un conteneur lisible sans les clés en clair', async () => {
    const raw = await exportVaults(VAULTS, PASSPHRASE);
    const env = JSON.parse(raw);
    expect(env.kind).toBe(VAULT_EXPORT_KIND);
    expect(env.version).toBe(1);
    expect(env.count).toBe(2);
    expect(typeof env.payload).toBe('string');
    expect(env.payload.startsWith('CS1:')).toBe(true);
    expect(raw).not.toContain('K7M2');
    expect(raw).not.toContain('Famille');
  });

  it('fait un aller-retour fidèle', async () => {
    const raw = await exportVaults(VAULTS, PASSPHRASE);
    await expect(importVaults(raw, PASSPHRASE)).resolves.toEqual(VAULTS);
  });

  it('normalise la lettre de décalage en majuscule au passage', async () => {
    const raw = await exportVaults([{ ...VAULTS[0], offsetLetter: 'c' }], PASSPHRASE);
    const [vault] = await importVaults(raw, PASSPHRASE);
    expect(vault.offsetLetter).toBe('C');
  });

  it('refuse d\'exporter une liste vide', async () => {
    await expect(exportVaults([], PASSPHRASE)).rejects.toBeInstanceOf(VaultTransferError);
  });

  it('refuse une phrase secrète trop courte (règle AES)', async () => {
    await expect(exportVaults(VAULTS, 'k')).rejects.toBeInstanceOf(AesPassphraseError);
  });

  it('refuse un vault invalide à l\'export (décalage non alphabétique)', async () => {
    const bad = [{ ...VAULTS[0], offsetLetter: 'ABC' }];
    await expect(exportVaults(bad, PASSPHRASE)).rejects.toBeInstanceOf(VaultTransferError);
  });

  it('rejette une phrase secrète incorrecte', async () => {
    const raw = await exportVaults(VAULTS, PASSPHRASE);
    await expect(importVaults(raw, 'autre phrase secrète')).rejects.toBeInstanceOf(VaultTransferError);
  });

  it('rejette un fichier qui n\'est pas un export vault', async () => {
    await expect(importVaults('{"kind":"autre"}', PASSPHRASE)).rejects.toBeInstanceOf(VaultTransferError);
    await expect(importVaults('pas du json', PASSPHRASE)).rejects.toBeInstanceOf(VaultTransferError);
    await expect(importVaults('[]', PASSPHRASE)).rejects.toBeInstanceOf(VaultTransferError);
  });

  it('rejette une version future du format', async () => {
    const raw = await exportVaults(VAULTS, PASSPHRASE);
    await expect(importVaults(editEnvelope(raw, { version: 2 }), PASSPHRASE)).rejects.toBeInstanceOf(
      VaultTransferError,
    );
  });

  it('rejette un conteneur sans charge utile', async () => {
    const raw = await exportVaults(VAULTS, PASSPHRASE);
    await expect(importVaults(editEnvelope(raw, { payload: '' }), PASSPHRASE)).rejects.toBeInstanceOf(
      VaultTransferError,
    );
  });
});

describe('sanitizeVaultItem', () => {
  it('ne garde que les six champs connus', () => {
    const item = sanitizeVaultItem({ ...VAULTS[0], admin: true, __proto__: { pollue: 1 } });
    expect(item).not.toBeNull();
    expect(Object.keys(item as object).sort()).toEqual([
      'createdAt',
      'icon',
      'id',
      'key',
      'name',
      'offsetLetter',
    ]);
  });

  it('rejette les entrées incomplètes ou mal typées', () => {
    expect(sanitizeVaultItem(null)).toBeNull();
    expect(sanitizeVaultItem({ ...VAULTS[0], id: '' })).toBeNull();
    expect(sanitizeVaultItem({ ...VAULTS[0], key: 42 })).toBeNull();
    expect(sanitizeVaultItem({ ...VAULTS[0], offsetLetter: '' })).toBeNull();
    expect(sanitizeVaultItem({ ...VAULTS[0], createdAt: 'hier' })).not.toBeNull();
  });
});

describe('mergeVaults', () => {
  it('ajoute les nouveaux vaults et ignore les doublons d\'id', () => {
    const incoming = [VAULTS[0], { ...VAULTS[1], id: 'v3', name: 'Ami' }];
    const res = mergeVaults([VAULTS[0]], incoming);
    expect(res.added).toBe(1);
    expect(res.skipped).toBe(1);
    expect(res.merged.map(v => v.id)).toEqual(['v1', 'v3']);
  });
});
