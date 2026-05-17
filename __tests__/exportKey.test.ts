import { copyToClipboard, shareKey } from '@/lib/exportKey';

const mockWriteText = jest.fn().mockResolvedValue(undefined);

beforeEach(() => {
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: mockWriteText },
    writable: true,
    configurable: true,
  });
  mockWriteText.mockClear();
});

describe('copyToClipboard', () => {
  it('appelle clipboard.writeText avec le bon texte', async () => {
    await copyToClipboard('HELLO');
    expect(mockWriteText).toHaveBeenCalledWith('HELLO');
  });

  it('ne crash pas sur string vide', async () => {
    await expect(copyToClipboard('')).resolves.toBeUndefined();
  });
});

describe('shareKey — fallback clipboard (pas de navigator.share)', () => {
  it('copie dans clipboard quand share indisponible', async () => {
    Object.defineProperty(navigator, 'share', {
      value: undefined, writable: true, configurable: true,
    });
    await shareKey('A', '#ALPHA-A01-SYNC');
    expect(mockWriteText).toHaveBeenCalled();
    const text: string = mockWriteText.mock.calls[0][0];
    expect(text).toContain('A');
    expect(text).toContain('#ALPHA-A01-SYNC');
  });

  it('utilise navigator.share quand disponible', async () => {
    const mockShare = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', {
      value: mockShare, writable: true, configurable: true,
    });
    await shareKey('SECRET', '#OMEGA-S42-SYNC');
    expect(mockShare).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'CRYPTOSYNC Key' })
    );
    expect(mockWriteText).not.toHaveBeenCalled();
  });
});
