import { webcrypto } from 'node:crypto';
import { encryptAes, decryptAes, AesDecryptError } from '@/lib/aesEngine';

// jsdom n'expose pas crypto.subtle — branche le webcrypto de Node si absent
if (!(globalThis.crypto as Crypto | undefined)?.subtle) {
  Object.defineProperty(globalThis, 'crypto', {
    value: webcrypto as unknown as Crypto,
    configurable: true,
  });
}

describe('encryptAes / decryptAes', () => {
  it('round-trip simple', async () => {
    const ct = await encryptAes('bonjour secret', 'phrase secrète partagée');
    expect(ct.startsWith('CS1:')).toBe(true);
    await expect(decryptAes(ct, 'phrase secrète partagée')).resolves.toBe('bonjour secret');
  });

  it('round-trip avec unicode, emojis et retours à la ligne', async () => {
    const msg = 'Héllo wörld 🌍\nLigne 2 — ça marche !';
    const ct = await encryptAes(msg, 'clé-ünïcode');
    await expect(decryptAes(ct, 'clé-ünïcode')).resolves.toBe(msg);
  });

  it('texte vide', async () => {
    const ct = await encryptAes('', 'k');
    await expect(decryptAes(ct, 'k')).resolves.toBe('');
  });

  it('IV aléatoire → deux chiffrements du même texte diffèrent', async () => {
    const a = await encryptAes('même message', 'k');
    const b = await encryptAes('même message', 'k');
    expect(a).not.toBe(b);
  });

  it('mauvaise clé → AesDecryptError', async () => {
    const ct = await encryptAes('secret', 'bonne clé');
    await expect(decryptAes(ct, 'mauvaise clé')).rejects.toThrow(AesDecryptError);
  });

  it('message corrompu → AesDecryptError', async () => {
    const ct = await encryptAes('secret', 'k');
    const parts = ct.split(':');
    const data = parts[3];
    const flipped = (data.charCodeAt(0) ^ 1).toString(16).padStart(2, '0') + data.slice(1);
    parts[3] = flipped;
    await expect(decryptAes(parts.join(':'), 'k')).rejects.toThrow(AesDecryptError);
  });

  it('format invalide → AesDecryptError', async () => {
    await expect(decryptAes('hello world', 'k')).rejects.toThrow(AesDecryptError);
    await expect(decryptAes('XX:aaa:bbb:ccc', 'k')).rejects.toThrow(AesDecryptError);
  });

  it('sel unique → même phrase secrète produit des tokens différents', async () => {
    const a = await encryptAes('x', 'k');
    const b = await encryptAes('x', 'k');
    expect(a.split(':')[1]).not.toBe(b.split(':')[1]);
  });
});
