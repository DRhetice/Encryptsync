const ALPHABET = 'abcdefghijklmnopqrstuvwxyz'.split('');

// Ponctuation qui déclenche un pivot en mode Hybride (superset du mode Dynamique)
const HYBRID_PIVOT_CHARS = new Set(['.', ',', '!', '?', ';', ':', '-', '/']);

// Calcule le décalage initial depuis la clé : somme des positions (1-indexé) % 26
export function calculateShift(key: string): number {
  if (!key) return 0;
  let sum = 0;
  for (const ch of key.toLowerCase()) {
    const idx = ALPHABET.indexOf(ch);
    if (idx !== -1) sum += idx + 1; // a=1, b=2, ..., z=26
  }
  return sum % 26;
}

// Chiffrement César dynamique — le point "." pivote le décalage
export function encrypt(plaintext: string, initialShift: number): string {
  let shift = initialShift;
  let result = '';
  let lastPlainIdx = -1;

  for (const ch of plaintext) {
    const lower = ch.toLowerCase();
    const idx = ALPHABET.indexOf(lower);

    if (idx !== -1) {
      result += ALPHABET[(idx + shift) % 26];
      lastPlainIdx = idx;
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
  let shift = initialShift;
  let result = '';
  let lastPlainIdx = -1;

  for (const ch of ciphertext) {
    const lower = ch.toLowerCase();
    const idx = ALPHABET.indexOf(lower);

    if (idx !== -1) {
      const plainIdx = (idx - shift + 26) % 26;
      result += ALPHABET[plainIdx];
      lastPlainIdx = plainIdx;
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
  let result = '';
  for (const ch of plaintext) {
    const idx = ALPHABET.indexOf(ch.toLowerCase());
    result += idx !== -1 ? ALPHABET[(idx + shift) % 26] : ch;
  }
  return result;
}

// Déchiffrement César Standard — décalage fixe, aucun pivot
export function decryptStandard(ciphertext: string, shift: number): string {
  let result = '';
  for (const ch of ciphertext) {
    const idx = ALPHABET.indexOf(ch.toLowerCase());
    result += idx !== -1 ? ALPHABET[(idx - shift + 26) % 26] : ch;
  }
  return result;
}

// Chiffrement Hybride — pivot sur toute ponctuation (., , ! ? ; : - /)
export function encryptHybrid(plaintext: string, initialShift: number): string {
  let shift = initialShift;
  let result = '';
  let lastPlainIdx = -1;

  for (const ch of plaintext) {
    const lower = ch.toLowerCase();
    const idx = ALPHABET.indexOf(lower);

    if (idx !== -1) {
      result += ALPHABET[(idx + shift) % 26];
      lastPlainIdx = idx;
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
  let shift = initialShift;
  let result = '';
  let lastPlainIdx = -1;

  for (const ch of ciphertext) {
    const lower = ch.toLowerCase();
    const idx = ALPHABET.indexOf(lower);

    if (idx !== -1) {
      const plainIdx = (idx - shift + 26) % 26;
      result += ALPHABET[plainIdx];
      lastPlainIdx = plainIdx;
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
