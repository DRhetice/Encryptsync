const ITERATIONS = 210_000;
const FORMAT_PREFIX = 'CS1';

// Longueur minimale appliquée au CHIFFREMENT AES-256-GCM uniquement.
// Le déchiffrement reste volontairement permissif : des jetons CS1 existants ont
// pu être produits avant cette règle (phrase courte) et doivent rester lisibles.
export const MIN_PASSPHRASE_LENGTH = 8;

// Erreur métier levée quand le déchiffrement échoue (clé fausse, message corrompu, format invalide)
export class AesDecryptError extends Error {}

// Erreur levée quand la phrase secrète fournie au chiffrement est refusée (trop courte, vide)
export class AesPassphraseError extends Error {}

function getSubtle(): SubtleCrypto {
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    throw new AesDecryptError('WebCrypto indisponible dans ce contexte');
  }
  return crypto.subtle;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(b64);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function deriveAesKey(passphrase: string, salt: Uint8Array<ArrayBuffer>, usage: KeyUsage[]): Promise<CryptoKey> {
  const subtle = getSubtle();
  const material = await subtle.importKey(
    'raw',
    new TextEncoder().encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  return subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    usage,
  );
}

// Format de sortie : CS1:<salt b64>:<iv b64>:<ciphertext b64>
export async function encryptAes(plaintext: string, passphrase: string): Promise<string> {
  if (typeof passphrase !== 'string' || passphrase.length < MIN_PASSPHRASE_LENGTH) {
    throw new AesPassphraseError(
      `Phrase secrète trop courte pour AES-256-GCM — ${MIN_PASSPHRASE_LENGTH} caractères minimum`,
    );
  }
  const subtle = getSubtle();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(passphrase, salt, ['encrypt']);
  const ciphertext = await subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(plaintext));
  return `${FORMAT_PREFIX}:${bytesToBase64(salt)}:${bytesToBase64(iv)}:${bytesToBase64(new Uint8Array(ciphertext))}`;
}

export async function decryptAes(token: string, passphrase: string): Promise<string> {
  const parts = token.trim().split(':');
  if (parts.length !== 4 || parts[0] !== FORMAT_PREFIX) {
    throw new AesDecryptError("Format de message AES invalide — ce texte n'a pas été chiffré en AES-256-GCM");
  }
  const [, saltB64, ivB64, dataB64] = parts;
  try {
    const subtle = getSubtle();
    const key = await deriveAesKey(passphrase, base64ToBytes(saltB64), ['decrypt']);
    const plaintext = await subtle.decrypt(
      { name: 'AES-GCM', iv: base64ToBytes(ivB64) },
      key,
      base64ToBytes(dataB64),
    );
    return new TextDecoder().decode(plaintext);
  } catch {
    throw new AesDecryptError('Clé incorrecte ou message corrompu');
  }
}
