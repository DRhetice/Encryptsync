import { calculateShift, encrypt, decrypt, encryptStandard, decryptStandard, generateStyleCode, generateStreamKey, stripAccents, vigenereEncrypt, vigenereDecrypt, xorEncrypt, xorDecrypt } from '@/lib/cipherEngine';

describe('calculateShift', () => {
  it('A → shift 1 (1-indexed)', () => {
    expect(calculateShift('A')).toBe(1);
  });

  it('AMI → (1+13+9) % 26 = 23', () => {
    expect(calculateShift('AMI')).toBe(23);
  });

  it('case-insensitive', () => {
    expect(calculateShift('ami')).toBe(calculateShift('AMI'));
  });

  it('Z → 26 % 26 = 0', () => {
    expect(calculateShift('Z')).toBe(0);
  });

  it('empty key → 0', () => {
    expect(calculateShift('')).toBe(0);
  });

  it('ignores non-letter characters', () => {
    expect(calculateShift('A1!')).toBe(calculateShift('A'));
  });
});

describe('encrypt', () => {
  it('spec example phrase 1: "je t\'aime" with shift=1 → "kf u\'bjnf"', () => {
    expect(encrypt("je t'aime", 1)).toBe("kf u'bjnf");
  });

  it('point pivote le shift — round trip', () => {
    const plain = "je t'aime. tu es tout pour moi.";
    const shift = calculateShift('A');
    const cipher = encrypt(plain, shift);
    expect(decrypt(cipher, shift)).toBe(plain);
  });

  it('aucune modification des espaces, apostrophes, virgules', () => {
    const result = encrypt("a, b! c", 1);
    expect(result).toBe('b, c! d');
  });

  it('seul le point déclenche le pivot', () => {
    // virgule et point d'exclamation NE pivotent PAS
    const r1 = encrypt("ab,cd", 1);
    const r2 = encrypt("ab.cd", 1);
    expect(r1[3]).toBe('d'); // c décalé par shift=1 → d, pas de pivot
    // Après le "." dans r2, le shift pivot depuis 'b'(idx=1), nouveau shift=(1+1)%26=2
    expect(r2[3]).toBe('e'); // c(idx=2) + 2 = e
  });

  it('shift 0 → texte inchangé', () => {
    expect(encrypt('hello', 0)).toBe('hello');
  });

  it('préserve la casse', () => {
    expect(encrypt('ABC', 1)).toBe('BCD');
    expect(encrypt('aBc', 1)).toBe('bCd');
  });

  it('wrap autour de z → a', () => {
    // z(25) + 1 = 26 % 26 = 0 → a
    expect(encrypt('z', 1)).toBe('a');
  });

  it('chiffre multiple phrases avec pivots corrects', () => {
    // key=A, shift=1
    // "ab." → a(0)+1=b, b(1)+1=c, '.'; last='b'(idx=1), new_shift=(1+1)=2
    // "ab" (suite) → a(0)+2=c, b(1)+2=d
    const result = encrypt('ab.ab', 1);
    expect(result).toBe('bc.cd');
  });
});

describe('decrypt', () => {
  it('inverse exact de encrypt', () => {
    const texts = [
      "bonjour monde",
      "salut, comment ca va?",
      "test avec points. plusieurs phrases. et encore.",
      "chiffrement. cesar. dynamique.",
    ];
    for (const t of texts) {
      const shift = calculateShift('AMI');
      expect(decrypt(encrypt(t, shift), shift)).toBe(t);
    }
  });

  it('pivot sur plaintext recalculé (pas ciphertext)', () => {
    const plain = "ab.cd";
    const shift = 1;
    const cipher = encrypt(plain, shift);
    const back = decrypt(cipher, shift);
    expect(back).toBe(plain);
  });

  it('shift 0 → inchangé', () => {
    expect(decrypt('hello', 0)).toBe('hello');
  });

  it('wrap z côté déchiffrement', () => {
    // a(0) - 1 + 26 = 25 → z
    expect(decrypt('a', 1)).toBe('z');
  });
});

describe('round-trip exhaustif', () => {
  const KEYS = ['A', 'Z', 'AMI', 'SECRET', 'HELLO', 'XYZ'];
  const TEXTS = [
    'simple test',
    "avec. plusieurs. points.",
    "ponctuation: virgule, tiret-et_underscore!",
    "chiffres 123 et lettres abc",
    'zzz wrap around aaa',
  ];

  for (const key of KEYS) {
    for (const text of TEXTS) {
      it(`key="${key}" text="${text.slice(0, 20)}..."`, () => {
        const shift = calculateShift(key);
        expect(decrypt(encrypt(text, shift), shift)).toBe(text);
      });
    }
  }
});

describe('caractères étendus', () => {
  it('stripAccents translittère les accents', () => {
    expect(stripAccents('héllô wörld')).toBe('hello world');
    expect(stripAccents('ÉLÈVE À LA PISCINE')).toBe('ELEVE A LA PISCINE');
  });

  it('chiffre les chiffres (mod 10)', () => {
    expect(encrypt('abc123', 1)).toBe('bcd234');
  });

  it('wrap des chiffres 9 → 0', () => {
    const shift = calculateShift('A');
    expect(decrypt(encrypt('9', shift), shift)).toBe('9');
    expect(encrypt('9', 1)).toBe('0');
  });

  it('les accents sont chiffrés au lieu de fuir en clair', () => {
    expect(encrypt('hé', 1)).toBe('if');
  });

  it('round-trip avec majuscules, chiffres et accents (translittérés)', () => {
    const shift = calculateShift('SECRET');
    expect(decrypt(encrypt("ÉLÈVE n°2 à l'école.", shift), shift)).toBe("ELEVE n°2 a l'ecole.");
  });

  it('round-trip standard casse + chiffres', () => {
    const out = decryptStandard(encryptStandard('Ab3 Zz9', 7), 7);
    expect(out).toBe('Ab3 Zz9');
  });
});

describe('generateStyleCode', () => {
  it('retourne string non vide', () => {
    expect(generateStyleCode('A', 'A').length).toBeGreaterThan(0);
  });

  it('contient -SYNC', () => {
    expect(generateStyleCode('SECRET', 'S')).toContain('-SYNC');
  });

  it('commence par #', () => {
    expect(generateStyleCode('A', 'A')).toMatch(/^#/);
  });
});

describe('generateStreamKey', () => {
  it('retourne string non vide', () => {
    expect(generateStreamKey('A', 1).length).toBeGreaterThan(0);
  });

  it('contient CIPHER et SYNC', () => {
    const key = generateStreamKey('A', 1);
    expect(key).toContain('CIPHER');
    expect(key).toContain('SYNC');
  });
});

describe('Vigenère', () => {
  it('round-trip basique', () => {
    const key = 'SECRET';
    const plain = 'bonjour monde';
    expect(vigenereDecrypt(vigenereEncrypt(plain, key), key)).toBe(plain);
  });

  it('préserve la casse', () => {
    const result = vigenereEncrypt('Hello', 'KEY');
    expect(result[0]).toBe(result[0].toUpperCase());
    expect(result[1]).toBe(result[1].toLowerCase());
  });

  it('clé unique → même résultat que César pour une lettre', () => {
    const r = vigenereEncrypt('a', 'A');
    expect(r).toBe('a');
  });

  it('chiffres et ponctuation préservés', () => {
    expect(vigenereDecrypt(vigenereEncrypt('a1! b2?', 'KEY'), 'KEY')).toBe('a1! b2?');
  });
});

describe('XOR', () => {
  it('round-trip basique', () => {
    const key = 'ma-cle-secrete';
    const plain = 'bonjour monde';
    const cipher = xorEncrypt(plain, key);
    expect(cipher.startsWith('XOR:')).toBe(true);
    expect(xorDecrypt(cipher, key)).toBe(plain);
  });

  it('hex valide en sortie', () => {
    const cipher = xorEncrypt('test', 'key');
    const hex = cipher.slice(4);
    expect(hex).toMatch(/^[0-9a-f]+$/);
  });

  it('erreur clé vide', () => {
    expect(() => xorEncrypt('a', '')).toThrow('clé vide');
    expect(() => xorDecrypt('XOR:aa', '')).toThrow('clé vide');
  });

  it('texte vide', () => {
    expect(xorDecrypt(xorEncrypt('', 'k'), 'k')).toBe('');
  });

  it('caractères spéciaux round-trip', () => {
    const text = 'émojis 🎉 et accents àèìòù';
    expect(xorDecrypt(xorEncrypt(text, 'clé123'), 'clé123')).toBe(text);
  });
});
