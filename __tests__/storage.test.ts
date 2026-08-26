import { getActiveKey, setActiveKey, getActiveLetter, setActiveLetter, getActiveVaultId, setActiveVaultId, clearActiveVaultId } from '@/lib/storage';

beforeEach(() => {
  localStorage.clear();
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

describe('activeVaultId', () => {
  it('null par défaut', () => {
    expect(getActiveVaultId()).toBeNull();
  });

  it('set puis clear', () => {
    setActiveVaultId('vault-1');
    expect(getActiveVaultId()).toBe('vault-1');
    clearActiveVaultId();
    expect(getActiveVaultId()).toBeNull();
  });
});
