import { getHistory, addHistory, clearHistory } from '@/lib/historyStore';

beforeEach(() => {
  sessionStorage.clear();
});

describe('historyStore', () => {
  it('retourne un tableau vide au démarrage', () => {
    expect(getHistory()).toEqual([]);
  });

  it('ajoute une entrée', () => {
    addHistory({ mode: 'encrypt', protocol: 'César', inputPreview: 'Hello', outputPreview: 'Uryyb' });
    const h = getHistory();
    expect(h).toHaveLength(1);
    expect(h[0].mode).toBe('encrypt');
    expect(h[0].protocol).toBe('César');
    expect(h[0].inputPreview).toBe('Hello');
    expect(h[0].outputPreview).toBe('Uryyb');
    expect(h[0].id).toBeTruthy();
    expect(h[0].timestamp).toBeGreaterThan(0);
  });

  it('ordonne du plus récent au plus ancien', () => {
    addHistory({ mode: 'encrypt', protocol: 'A', inputPreview: 'a', outputPreview: 'b' });
    addHistory({ mode: 'decrypt', protocol: 'B', inputPreview: 'c', outputPreview: 'd' });
    const h = getHistory();
    expect(h[0].protocol).toBe('B');
    expect(h[1].protocol).toBe('A');
  });

  it('limite à 50 entrées', () => {
    for (let i = 0; i < 60; i++) {
      addHistory({ mode: 'encrypt', protocol: `P${i}`, inputPreview: '', outputPreview: '' });
    }
    expect(getHistory()).toHaveLength(50);
    expect(getHistory()[0].protocol).toBe('P59');
  });

  it('clearHistory vide tout', () => {
    addHistory({ mode: 'encrypt', protocol: 'X', inputPreview: '', outputPreview: '' });
    clearHistory();
    expect(getHistory()).toEqual([]);
  });
});
