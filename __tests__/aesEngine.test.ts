import { webcrypto } from 'node:crypto';
import {
  encryptAes,
  decryptAes,
  AesDecryptError,
  AesPassphraseError,
  MIN_PASSPHRASE_LENGTH,
} from '@/lib/aesEngine';

// jsdom n'expose pas crypto.subtle — branche le webcrypto de Node si absent
if (!(globalThis.crypto as Crypto | undefined)?.subtle) {
  Object.defineProperty(globalThis, 'crypto', {
    value: webcrypto as unknown as Crypto,
    configurable: true,
  });
}

const PASSPHRASE = 'phrase secrète partagée';

// Jeton CS1 fabriqué hors de encryptAes : simule un message chiffré AVANT la règle
// de longueur minimale (ex. phrase « k ») qui doit rester déchiffrable.
async function legacyToken(plaintext: string, passphrase: string): Promise<string> {
  const enc = new TextEncoder();
  const salt = webcrypto.getRandomValues(new Uint8Array(16));
  const iv = webcrypto.getRandomValues(new Uint8Array(12));
  const material = await webcrypto.subtle.importKey('raw', enc.encode(passphrase), 'PBKDF2', false, [
    'deriveKey',
  ]);
  const key = await webcrypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 210_000, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt'],
  );
  const ct = await webcrypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(plaintext));
  const b64 = (u: Uint8Array) => Buffer.from(u).toString('base64');
  return `CS1:${b64(salt)}:${b64(iv)}:${b64(new Uint8Array(ct))}`;
}

describe('encryptAes / decryptAes', () => {
  it('round-trip simple', async () => {
    const ct = await encryptAes('bonjour secret', PASSPHRASE);
    expect(ct.startsWith('CS1:')).toBe(true);
    await expect(decryptAes(ct, PASSPHRASE)).resolves.toBe('bonjour secret');
  });

  it('round-trip avec unicode, emojis et retours à la ligne', async () => {
    const msg = 'Héllo wörld 🌍\nLigne 2 — ça marche !';
    const ct = await encryptAes(msg, 'clé-ünïcode');
    await expect(decryptAes(ct, 'clé-ünïcode')).resolves.toBe(msg);
  });

  it('round-trip sensible à la casse (phrase minuscule)', async () => {
    const ct = await encryptAes('secret', 'ma phrase secrète');
    await expect(decryptAes(ct, 'ma phrase secrète')).resolves.toBe('secret');
    await expect(decryptAes(ct, 'MA PHRASE SECRÈTE')).rejects.toThrow(AesDecryptError);
  });

  it('texte vide', async () => {
    const ct = await encryptAes('', 'passphrase');
    await expect(decryptAes(ct, 'passphrase')).resolves.toBe('');
  });

  it('IV aléatoire → deux chiffrements du même texte diffèrent', async () => {
    const a = await encryptAes('même message', 'passphrase');
    const b = await encryptAes('même message', 'passphrase');
    expect(a).not.toBe(b);
  });

  it('mauvaise clé → AesDecryptError', async () => {
    const ct = await encryptAes('secret', 'bonne clé');
    await expect(decryptAes(ct, 'mauvaise clé')).rejects.toThrow(AesDecryptError);
  });

  it('message corrompu → AesDecryptError', async () => {
    const ct = await encryptAes('secret', 'passphrase');
    const parts = ct.split(':');
    const data = parts[3];
    const flipped = (data.charCodeAt(0) ^ 1).toString(16).padStart(2, '0') + data.slice(1);
    parts[3] = flipped;
    await expect(decryptAes(parts.join(':'), 'passphrase')).rejects.toThrow(AesDecryptError);
  });

  it('format invalide → AesDecryptError', async () => {
    await expect(decryptAes('hello world', 'passphrase')).rejects.toThrow(AesDecryptError);
    await expect(decryptAes('XX:aaa:bbb:ccc', 'passphrase')).rejects.toThrow(AesDecryptError);
  });

  it('sel unique → même phrase secrète produit des tokens différents', async () => {
    const a = await encryptAes('x', 'passphrase');
    const b = await encryptAes('x', 'passphrase');
    expect(a.split(':')[1]).not.toBe(b.split(':')[1]);
  });
});

describe('règle de longueur de la phrase secrète', () => {
  it('refuse une phrase vide, une lettre César ou 7 caractères', async () => {
    await expect(encryptAes('secret', '')).rejects.toThrow(AesPassphraseError);
    await expect(encryptAes('secret', 'A')).rejects.toThrow(AesPassphraseError);
    await expect(encryptAes('secret', '1234567')).rejects.toThrow(AesPassphraseError);
  });

  it('accepte exactement MIN_PASSPHRASE_LENGTH caractères', async () => {
    const exact = 'a'.repeat(MIN_PASSPHRASE_LENGTH);
    const ct = await encryptAes('secret', exact);
    await expect(decryptAes(ct, exact)).resolves.toBe('secret');
  });

  it('déchiffrement permissif : un jeton CS1 ancien à phrase courte reste lisible', async () => {
    const token = await legacyToken('message hérité', 'k');
    await expect(decryptAes(token, 'k')).resolves.toBe('message hérité');
  });
});
