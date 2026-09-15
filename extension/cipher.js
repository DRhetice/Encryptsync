/* eslint-disable */
// CRYPTOSYNC Extension — cipher engine (César, Vigenère, XOR, AES-256-GCM)
// Extrait de lib/cipherEngine.ts + lib/aesEngine.ts

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz'.split('');
const DIGITS = '0123456789'.split('');

function normalizeShift(shift) {
  return ((Math.round(shift) % 26) + 26) % 26;
}

function stripAccents(text) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function shiftChar(ch, amount) {
  const norm = stripAccents(ch.toLowerCase())[0];
  if (!norm) return null;
  const c = norm;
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

function calculateShift(key) {
  if (!key) return 0;
  let sum = 0;
  for (const ch of stripAccents(key.toLowerCase())) {
    const idx = ALPHABET.indexOf(ch);
    if (idx !== -1) sum += idx + 1;
  }
  return sum % 26;
}

// César Dynamique
function encryptDynamic(plaintext, initialShift) {
  let shift = normalizeShift(initialShift);
  let result = '';
  let lastPlainIdx = -1;
  for (const ch of plaintext) {
    const shifted = shiftChar(ch, shift);
    if (shifted !== null) {
      result += shifted;
      const idx = ALPHABET.indexOf(stripAccents(ch.toLowerCase())[0]);
      if (idx !== -1) lastPlainIdx = idx;
    } else if (ch === '.') {
      result += '.';
      if (lastPlainIdx !== -1) shift = (lastPlainIdx + 1) % 26;
    } else {
      result += ch;
    }
  }
  return result;
}

function decryptDynamic(ciphertext, initialShift) {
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
      if (lastPlainIdx !== -1) shift = (lastPlainIdx + 1) % 26;
    } else {
      result += ch;
    }
  }
  return result;
}

// César Standard
function encryptStandard(text, shift) {
  const s = normalizeShift(shift);
  let result = '';
  for (const ch of text) { result += shiftChar(ch, s) ?? ch; }
  return result;
}

function decryptStandard(text, shift) {
  const s = normalizeShift(shift);
  let result = '';
  for (const ch of text) { result += shiftChar(ch, -s) ?? ch; }
  return result;
}

// Vigenère
function vigenereKeyStream(key) {
  const clean = stripAccents(key.toLowerCase()).replace(/[^a-z]/g, '');
  if (!clean.length) return [0];
  return clean.split('').map(ch => ALPHABET.indexOf(ch));
}

function vigenereEncrypt(plaintext, key) {
  const stream = vigenereKeyStream(key);
  let ki = 0, result = '';
  for (const ch of plaintext) {
    const shifted = shiftChar(ch, stream[ki % stream.length]);
    if (shifted !== null) { result += shifted; ki++; } else { result += ch; }
  }
  return result;
}

function vigenereDecrypt(ciphertext, key) {
  const stream = vigenereKeyStream(key);
  let ki = 0, result = '';
  for (const ch of ciphertext) {
    const unshifted = shiftChar(ch, -stream[ki % stream.length]);
    if (unshifted !== null) { result += unshifted; ki++; } else { result += ch; }
  }
  return result;
}

// XOR
function xorBytes(data, key) {
  const out = new Uint8Array(data.length);
  for (let i = 0; i < data.length; i++) { out[i] = data[i] ^ key[i % key.length]; }
  return out;
}

function toHex(bytes) {
  return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
}

function fromHex(hex) {
  const clean = hex.replace(/\s/g, '');
  if (clean.length % 2 !== 0) throw new Error('XOR: hex invalide');
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(clean.substring(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

function textToBytes(text) { return new TextEncoder().encode(text); }
function bytesToText(bytes) { return new TextDecoder().decode(bytes); }

function xorEncrypt(plaintext, key) {
  const keyBytes = textToBytes(key);
  if (!keyBytes.length) throw new Error('Clé XOR vide');
  return 'XOR:' + toHex(xorBytes(textToBytes(plaintext), keyBytes));
}

function xorDecrypt(ciphertext, key) {
  const keyBytes = textToBytes(key);
  if (!keyBytes.length) throw new Error('Clé XOR vide');
  const hex = ciphertext.startsWith('XOR:') ? ciphertext.slice(4) : ciphertext;
  return bytesToText(xorBytes(fromHex(hex), keyBytes));
}

// AES-256-GCM
async function deriveKey(password, salt) {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 210000, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

async function aesEncrypt(plaintext, password) {
  const enc = new TextEncoder();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(plaintext));
  return 'CS1:' + btoa(String.fromCharCode(...salt, ...iv, ...new Uint8Array(ct)));
}

async function aesDecrypt(ciphertext, password) {
  const raw = atob(ciphertext.replace('CS1:', ''));
  const bytes = Uint8Array.from(raw, c => c.charCodeAt(0));
  const salt = bytes.slice(0, 16);
  const iv = bytes.slice(16, 28);
  const ct = bytes.slice(28);
  const key = await deriveKey(password, salt);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
  return new TextDecoder().decode(pt);
}

// API unifiée
async function encryptText(text, protocol, key) {
  const shift = calculateShift(key);
  switch (protocol) {
    case 'cesar-standard': return encryptStandard(text, shift);
    case 'vigenere': return vigenereEncrypt(text, key);
    case 'xor': return xorEncrypt(text, key);
    case 'aes': return await aesEncrypt(text, key);
    default: return encryptDynamic(text, shift);
  }
}

async function decryptText(text, protocol, key) {
  const shift = calculateShift(key);
  switch (protocol) {
    case 'cesar-standard': return decryptStandard(text, shift);
    case 'vigenere': return vigenereDecrypt(text, key);
    case 'xor': return xorDecrypt(text, key);
    case 'aes': return await aesDecrypt(text, key);
    default: return decryptDynamic(text, shift);
  }
}
