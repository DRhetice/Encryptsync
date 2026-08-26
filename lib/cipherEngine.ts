const ALPHABET = 'abcdefghijklmnopqrstuvwxyz'.split('');
const DIGITS = '0123456789'.split('');

// Normalise un décalage quelconque dans [0, 25]
function normalizeShift(shift: number): number {
  return ((Math.round(shift) % 26) + 26) % 26;
}

// Ponctuation qui déclenche un pivot en mode Hybride (superset du mode Dynamique)
const HYBRID_PIVOT_CHARS = new Set(['.', ',', '!', '?', ';', ':', '-', '/']);

// Translittère les accents (é → e, È → E) pour qu'ils soient chiffrés au lieu de passer en clair
export function stripAccents(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

// Décale une lettre (casse préservée) ou un chiffre (mod 10) ; null si non chiffrable
function shiftChar(ch: string, amount: number): string | null {
  const norm = stripAccents(ch.toLowerCase());
  if (!norm) return null;
  const c = norm[0];

  const letterIdx = ALPHABET.indexOf(c);
  if (letterIdx !== -1) {
    const shifted = ALPHABET[(letterIdx + ((amount % 26) + 26) % 26) % 26];
    const isUpper = ch !== ch.toLowerCase() && ch === ch.toUpperCase();
    return isUpper ? shifted.toUpperCase() : shifted;
  }

  const digitIdx = DIGITS.indexOf(c);
  if (digitIdx !== -1) {
    return String((digitIdx + ((amount % 10) + 10) % 10) % 10);
  }

  return null;
}

// Calcule le décalage initial depuis la clé : somme des positions (1-indexé) % 26
export function calculateShift(key: string): number {
  if (!key) return 0;
  let sum = 0;
  for (const ch of stripAccents(key.toLowerCase())) {
    const idx = ALPHABET.indexOf(ch);
    if (idx !== -1) sum += idx + 1; // a=1, b=2, ..., z=26
  }
  return sum % 26;
}

// Chiffrement César dynamique — le point "." pivote le décalage
export function encrypt(plaintext: string, initialShift: number): string {
  let shift = normalizeShift(initialShift);
  let result = '';
  let lastPlainIdx = -1;

  for (const ch of plaintext) {
    const shifted = shiftChar(ch, shift);

    if (shifted !== null) {
      result += shifted;
      // Le pivot est piloté par les lettres uniquement (index du plaintext)
      const idx = ALPHABET.indexOf(stripAccents(ch.toLowerCase())[0]);
      if (idx !== -1) lastPlainIdx = idx;
    } else if (ch === '.') {
      result += '.';
      if (lastPlainIdx !== -1) {
        shift = (lastPlainIdx + 1) % 26;
      }
    } else {
      result += ch;
    }
  }

  return result;
}

// Déchiffrement César dynamique — pivot calculé sur le plaintext (après déchiffrement)
export function decrypt(ciphertext: string, initialShift: number): string {
  let shift = normalizeShift(initialShift);
  let result = '';
  let lastPlainIdx = -1;

  for (const ch of ciphertext) {
    const unshifted = shiftChar(ch, -shift);

    if (unshifted !== null) {
      result += unshifted;
      const idx = ALPHABET.indexOf(stripAccents(unshifted.toLowerCase())[0]);
      if (idx !== -1) lastPlainIdx = idx;
    } else if (ch === '.') {
      result += '.';
      if (lastPlainIdx !== -1) {
        shift = (lastPlainIdx + 1) % 26;
      }
    } else {
      result += ch;
    }
  }

  return result;
}

// Chiffrement César Standard — décalage fixe, aucun pivot
export function encryptStandard(plaintext: string, shift: number): string {
  const s = normalizeShift(shift);
  let result = '';
  for (const ch of plaintext) {
    result += shiftChar(ch, s) ?? ch;
  }
  return result;
}

// Déchiffrement César Standard — décalage fixe, aucun pivot
export function decryptStandard(ciphertext: string, shift: number): string {
  const s = normalizeShift(shift);
  let result = '';
  for (const ch of ciphertext) {
    result += shiftChar(ch, -s) ?? ch;
  }
  return result;
}

// Chiffrement Hybride — pivot sur toute ponctuation (., , ! ? ; : - /)
export function encryptHybrid(plaintext: string, initialShift: number): string {
  let shift = normalizeShift(initialShift);
  let result = '';
  let lastPlainIdx = -1;

  for (const ch of plaintext) {
    const shifted = shiftChar(ch, shift);

    if (shifted !== null) {
      result += shifted;
      const idx = ALPHABET.indexOf(stripAccents(ch.toLowerCase())[0]);
      if (idx !== -1) lastPlainIdx = idx;
    } else if (HYBRID_PIVOT_CHARS.has(ch)) {
      result += ch;
      if (lastPlainIdx !== -1) {
        shift = (lastPlainIdx + 1) % 26;
      }
    } else {
      result += ch;
    }
  }

  return result;
}

// Déchiffrement Hybride — pivot sur toute ponctuation
export function decryptHybrid(ciphertext: string, initialShift: number): string {
  let shift = normalizeShift(initialShift);
  let result = '';
  let lastPlainIdx = -1;

  for (const ch of ciphertext) {
    const unshifted = shiftChar(ch, -shift);

    if (unshifted !== null) {
      result += unshifted;
      const idx = ALPHABET.indexOf(stripAccents(unshifted.toLowerCase())[0]);
      if (idx !== -1) lastPlainIdx = idx;
    } else if (HYBRID_PIVOT_CHARS.has(ch)) {
      result += ch;
      if (lastPlainIdx !== -1) {
        shift = (lastPlainIdx + 1) % 26;
      }
    } else {
      result += ch;
    }
  }

  return result;
}

// Génère un code de style unique basé sur la clé et la lettre de décalage
export function generateStyleCode(key: string, offsetLetter: string): string {
  const words = ['ALPHA', 'BETA', 'DELTA', 'ECHO', 'FOXTROT', 'GAMMA', 'HELIX', 'ZETA', 'OMEGA', 'SIGMA'];
  const keyHash = key.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const word = words[keyHash % words.length];
  const num = String(keyHash % 100).padStart(2, '0');
  return `#${word}-${offsetLetter.toUpperCase()}${num}-SYNC`;
}

// Génère une clé lisible (stream key)
export function generateStreamKey(offsetLetter: string, shift: number): string {
  const num = String(shift).padStart(2, '0');
  return `CIPHER-${offsetLetter.toUpperCase()}${num}-SYNC-${String(shift * 3 + 7).padStart(3, '0')}`;
}
