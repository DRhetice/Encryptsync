# Crypto-agilité — Encryptsync

> État au 2026-12-19 (version applicative `0.3.0`). Ce document décrit uniquement ce qui est présent dans le code.

## 1. Ce que « crypto-agilité » couvre ici

1. **Agilité de format** : les messages AES portent un préfixe de version (`CS1`) pour pouvoir introduire un format successeur sans perdre la lecture des anciens.
2. **Agilité de clé** : les vaults stockent chacun leur clé (lettre + Stream Key) ; changer de clé ne détruit pas les vaults existants.
3. **Procédure de rotation** : changement de phrase secrète d'un message AES, et rotation d'une clé de vault.

## 2. Paramètres cryptographiques (AES-256-GCM)

| Élément | Valeur dans le code | Référence |
|---------|--------------------|-----------|
| Algorithme | AES-256-GCM (WebCrypto `crypto.subtle`) | `lib/aesEngine.ts` |
| Dérivation | PBKDF2, HMAC-SHA-256, 210 000 itérations | `ITERATIONS` |
| Sel | 16 octets aléatoires par message (`crypto.getRandomValues`) | `encryptAes` |
| IV / nonce | 12 octets aléatoires par message | `encryptAes` |
| Longueur de clé | 256 bits | `deriveAesKey` |
| Préfixe de format | `CS1` | `FORMAT_PREFIX` |

Format filaire d'un message AES :

```
CS1:<sel base64>:<iv base64>:<chiffré base64>
```

Le tag d'authentification GCM est concaténé au chiffré par WebCrypto (pas de champ séparé). Une phrase secrète erronée ou un message altéré lève `AesDecryptError`.

## 3. Comment ajouter un format (`CS2`)

Règles à respecter :

1. **Ne pas modifier le chemin `CS1`** (lecture et écriture) : il reste la référence pour les messages existants.
2. Ajouter un nouveau module (ex. `lib/aesEngineV2.ts`) avec ses propres constantes (`FORMAT_PREFIX = 'CS2'`, itérations, tailles de sel/IV).
3. Router au déchiffrement selon le préfixe : `CS1:` → moteur v1, `CS2:` → moteur v2. Le mode AES explicite peut rester disponible pour lever une ambiguïté.
4. Les pages `/encrypt` et `/demo` importent aujourd'hui `encryptAes`/`decryptAes` de `@/lib/aesEngine` : les faire passer par un point d'entrée qui choisit la version en écriture (v2 par défaut) tout en gardant la lecture v1.
5. Ajouter des tests de compatibilité : un message `CS1` connu doit toujours se déchiffrer ; un message `CS2` ne doit pas être accepté par le parseur `CS1`.

## 4. Rotation de la phrase secrète (AES)

Il n'y a **pas de re-chiffrement en place** (pas de fonction qui déchiffre et rechiffre en un appel). Procédure actuelle :

1. `/decrypt`, mode **AES-256-GCM** : coller le message `CS1:…` et l'ancienne phrase secrète.
2. Copier le texte clair.
3. `/encrypt`, mode **AES-256-GCM** : saisir le texte clair et la nouvelle phrase secrète.
4. Transmettre le nouveau message `CS1:…` ; l'ancien message reste déchiffrable avec l'ancienne phrase (pas de révocation possible sur un message déjà transmis).

Conséquence : la rotation protège les **futurs** messages, elle n'invalide pas les anciens. Pour un usage à forte contrainte, prévoir un re-chiffrement en masse hors de l'outil.

## 5. Rotation d'une clé de vault

Les vaults sont des entrées `VaultItem { id, name, key, offsetLetter, icon, createdAt }` dans IndexedDB (`cryptosync` / magasin `vaults`), avec migration unique depuis `localStorage` (`cryptosync_vaults`).

- Chaque vault porte sa propre clé : changer la lettre active sur `/` crée une nouvelle Stream Key **sans effacer** les vaults.
- Il n'y a pas de champ de date de rotation ni d'historique par vault : la rotation consiste à créer une entrée avec la nouvelle clé et à supprimer l'ancienne dans `/vault`.
- Les clés de vault sont stockées **en clair** dans le navigateur : ce magasin n'est pas chiffré.

## 6. Points d'attention ouverts

- Les modes César / Vigenère / XOR restent disponibles pour la démonstration ; ils ne sont pas cryptographiquement sûrs.
- `ITERATIONS` (210 000) est une constante de code : la changer rendrait les anciens messages indéchiffrables si elle était appliquée à la lecture `CS1`. Pour l'augmenter, passer par un nouveau préfixe (voir §3) ou stocker les paramètres dans l'en-tête du message.
- Aucune licence n'est encore déclarée dans le dépôt.
