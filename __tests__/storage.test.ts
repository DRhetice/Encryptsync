import {
  getVaults, saveVault, deleteVault,
  getActiveKey, setActiveKey,
  getActiveLetter, setActiveLetter,
  VaultItem,
} from '@/lib/storage';

const makeVault = (id: string, name = 'Test'): VaultItem => ({
  id,
  name,
  key: 'A',
  offsetLetter: 'A',
  icon: 'folder_special',
  createdAt: Date.now(),
});

beforeEach(() => {
  localStorage.clear();
});

describe('getVaults / saveVault', () => {
  it('retourne [] si rien en localStorage', () => {
    expect(getVaults()).toEqual([]);
  });

  it('sauvegarde et récupère un vault', () => {
    const v = makeVault('v1', 'Alice');
    saveVault(v);
    const vaults = getVaults();
    expect(vaults).toHaveLength(1);
    expect(vaults[0].name).toBe('Alice');
  });

  it('sauvegarde plusieurs vaults', () => {
    saveVault(makeVault('v1', 'Alice'));
    saveVault(makeVault('v2', 'Bob'));
    expect(getVaults()).toHaveLength(2);
  });

  it('met à jour un vault existant (même id)', () => {
    saveVault(makeVault('v1', 'Alice'));
    saveVault({ ...makeVault('v1'), name: 'Alice Updated' });
    const vaults = getVaults();
    expect(vaults).toHaveLength(1);
    expect(vaults[0].name).toBe('Alice Updated');
  });
});

describe('deleteVault', () => {
  it('supprime le bon vault', () => {
    saveVault(makeVault('v1', 'Alice'));
    saveVault(makeVault('v2', 'Bob'));
    deleteVault('v1');
    const vaults = getVaults();
    expect(vaults).toHaveLength(1);
    expect(vaults[0].id).toBe('v2');
  });

  it('ne crash pas si id inexistant', () => {
    expect(() => deleteVault('ghost')).not.toThrow();
  });
});

describe('activeKey', () => {
  it('null si non défini', () => {
    expect(getActiveKey()).toBeNull();
  });

  it('setActiveKey puis getActiveKey', () => {
    setActiveKey('AMI');
    expect(getActiveKey()).toBe('AMI');
  });
});

describe('activeLetter', () => {
  it('défaut "A" si non défini', () => {
    expect(getActiveLetter()).toBe('A');
  });

  it('setActiveLetter puis getActiveLetter', () => {
    setActiveLetter('Z');
    expect(getActiveLetter()).toBe('Z');
  });
});
