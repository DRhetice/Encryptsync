import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { loadVaults, putVault, removeVault } from '@/lib/vaultStore';
import type { VaultItem } from '@/lib/storage';

const makeVault = (id: string, createdAt = Date.now()): VaultItem => ({
  id,
  name: `V-${id}`,
  key: 'A',
  offsetLetter: 'A',
  icon: 'folder_special',
  createdAt,
});

beforeEach(() => {
  (globalThis as { indexedDB?: unknown }).indexedDB = new IDBFactory();
  localStorage.clear();
});

describe('vaultStore (IndexedDB)', () => {
  // Doit rester en premier : la migration legacy ne s'exécute qu'une fois par module
  it('migration automatique depuis localStorage', async () => {
    localStorage.setItem(
      'cryptosync_vaults',
      JSON.stringify([makeVault('legacy-1'), makeVault('legacy-2')]),
    );
    const all = await loadVaults();
    expect(all.map(v => v.id).sort()).toEqual(['legacy-1', 'legacy-2']);
    expect(localStorage.getItem('cryptosync_vaults')).toBeNull();
  });

  it('loadVaults vide au départ', async () => {
    expect(await loadVaults()).toEqual([]);
  });

  it('put puis load', async () => {
    await putVault(makeVault('v1'));
    const all = await loadVaults();
    expect(all).toHaveLength(1);
    expect(all[0].name).toBe('V-v1');
  });

  it('met à jour un vault existant (même id)', async () => {
    await putVault(makeVault('v1'));
    await putVault({ ...makeVault('v1'), name: 'Updated' });
    const all = await loadVaults();
    expect(all).toHaveLength(1);
    expect(all[0].name).toBe('Updated');
  });

  it('loadVaults trie par createdAt', async () => {
    await putVault(makeVault('recent', 2000));
    await putVault(makeVault('old', 1000));
    const all = await loadVaults();
    expect(all.map(v => v.id)).toEqual(['old', 'recent']);
  });

  it('removeVault supprime le bon vault', async () => {
    await putVault(makeVault('v1'));
    await putVault(makeVault('v2'));
    expect(await removeVault('v1')).toBe(true);
    const all = await loadVaults();
    expect(all.map(v => v.id)).toEqual(['v2']);
  });

  it('removeVault sur id inexistant ne crash pas', async () => {
    expect(await removeVault('ghost')).toBe(true);
  });
});
