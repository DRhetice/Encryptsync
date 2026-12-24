# Encryptsync (CRYPTOSYNC)

Application web de chiffrement de texte **100 % locale** : tout se passe dans le navigateur (WebCrypto, `localStorage`, `sessionStorage`, `IndexedDB`). Aucun compte, aucun backend, aucune donnée envoyée à un serveur.

> Version applicative : `0.3.0` (nom de paquet npm : `cryptosync`).
> Interface en français, installable en PWA.

## Fonctionnalités

| Page | Rôle |
|------|------|
| `/` | Générateur de clé : choisit une lettre (A–Z → décalage 1–26), affiche la Stream Key, le Style Code et une barre d'entropie ; copie/partage via Web Share API |
| `/encrypt` | Chiffrement : César Dynamique (défaut), César Standard, César Hybride, Vigenère, XOR, AES-256-GCM |
| `/decrypt` | Déchiffrement des mêmes protocoles (protocole choisi dans le sélecteur ; `XOR:` toléré en option pour XOR, `CS1:` requis en AES-256-GCM) |
| `/vault` | Coffre de clés : liste de vaults (nom, clé, lettre, icône) dans IndexedDB, migration unique depuis l'ancien `localStorage` |
| `/share` | Partage P2P éphémère par WebRTC (DataChannel + signal offre/réponse transmis par QR/texte) |
| `/demo` | Démonstration guidée des protocoles et du format AES |

Autres éléments : thème clair/sombre persistant, historique de session (50 entrées max, `sessionStorage`), service worker + manifest pour l'installation PWA.

## Algorithmes et niveaux de sécurité

| Protocole | Usage | Niveau |
|-----------|-------|--------|
| **AES-256-GCM** (`lib/aesEngine.ts`) | Chiffrement de vrai texte sensible | **Sécurisé** (WebCrypto, PBKDF2-SHA-256 210 000 itérations, sel et IV aléatoires par message) |
| César Dynamique / Standard / Hybride (`lib/cipherEngine.ts`) | Pédagogie, jeux, obfuscation | **Non sécurisé** — chiffrement par substitution, cassable par analyse de fréquence |
| Vigenère (`lib/cipherEngine.ts`) | Pédagogie | **Non sécurisé** |
| XOR avec clé répétée (`lib/cipherEngine.ts`) | Pédagogie / tests | **Non sécurisé** |

Un chiffrement César, Vigenère ou XOR ne protège pas un secret réel : réserver ces modes à la démonstration. Pour un usage sérieux, utiliser AES-256-GCM avec une phrase secrète longue.

## Crypto-agilité

Le format de message et les paramètres cryptographiques sont centralisés pour permettre une évolution sans casser l'existant.

- **Version de format** : préfixe `CS1` (`FORMAT_PREFIX` dans `lib/aesEngine.ts`). Un message AES a la forme `CS1:<sel base64>:<IV base64>:<chiffré base64>` (sel 16 octets, IV 12 octets, tag GCM inclus par WebCrypto).
- **Dérivation de clé** : PBKDF2-HMAC-SHA-256, 210 000 itérations (`ITERATIONS`), clé AES-256.
- **Algorithme** : AES-256-GCM, sel et IV neufs à chaque chiffrement (pas de réutilisation de nonce).
- **Détection** : le déchiffrement AES exige exactement 4 segments et le préfixe `CS1` ; tout autre format lève `AesDecryptError`.
- **Changement de phrase secrète** : il n'existe pas encore de re-chiffrement en place. Procédure manuelle : déchiffrer avec l'ancienne phrase (`/decrypt`, mode AES-256-GCM), puis rechiffrer le texte clair avec la nouvelle (`/encrypt`). Le nouveau message porte un sel/IV neufs.
- **Changement de clé de vault** : la clé est un couple lettre + Stream Key ; changer de lettre sur `/` génère une nouvelle clé sans effacer les vaults existants (chaque vault garde sa propre clé).
- **Ajout d'un futur format `CS2`** : conserver le chemin de lecture `CS1`, introduire un nouveau préfixe et un nouveau module plutôt que de modifier `CS1` ; le déchiffrement doit router selon le préfixe.

Détail complet et procédures : [`docs/CRYPTO-AGILITE.md`](docs/CRYPTO-AGILITE.md).

## Modèle de sécurité et données locales

- Traitement intégral côté client ; aucune requête vers un backend applicatif.
- `localStorage` : clé active, lettre active, vault actif (et migration de l'ancienne liste de vaults).
- `IndexedDB` (base `cryptosync`, magasin `vaults`) : vaults `{ id, name, key, offsetLetter, icon, createdAt }`. **Les clés de vault sont stockées en clair dans le navigateur** : cet espace n'est pas un coffre chiffré, il ne protège pas contre un accès à l'appareil ou au profil navigateur.
- `sessionStorage` : historique des 50 derniers chiffrements/déchiffrements (aperçus tronqués), effacé à la fin de la session.
- `/share` : signalisation WebRTC copiée manuellement (QR/texte) ; un serveur STUN public (`stun.l.google.com:19302`) est utilisé pour découvrir l'adresse réseau, mais le contenu de la conversation ne transite pas par ce serveur.
- Sauvegarde des vaults : `lib/vaultTransfer.ts` produit un export JSON dont la charge utile est chiffrée en AES-256-GCM (format `CS1:` de `aesEngine`, phrase secrète ≥ 8 caractères) — `exportVaults`, `importVaults`, `mergeVaults`. Conteneur : `{ kind: "encryptsync-vault-export", version: 1, exportedAt, count, payload }`. L'import valide chaque entrée et ignore les vaults dont l'`id` existe déjà. **Interface (boutons Exporter / Importer sur `/vault`) pas encore branchée.**
- Aucun secret, token ou clé d'API n'est présent dans le dépôt.

## Démarrage

Prérequis : Node.js 20+ (image Docker : `node:20-alpine`).

```bash
npm ci
npm run dev      # http://localhost:3000
npm test         # Jest (jsdom)
npm run lint     # ESLint
npm run typecheck  # tsc --noEmit
npm run build    # build Next.js
```

Build conteneurisé : `docker build -t encryptsync .` (Dockerfile multi-étapes, utilisateur `nextjs` non root).

## Structure

```
app/            routes Next.js (page, encrypt, decrypt, vault, share, demo)
components/     UI (KeySelector, SecurityBar, VaultCard, P2PShare, Toast…)
lib/            logique pure : aesEngine, cipherEngine, storage, vaultStore, vaultTransfer, historyStore, p2p, exportKey
__tests__/      tests Jest (moteurs, vault, historique, stockage, composants)
docs/           TESTING.md (cas d'usage), CRYPTO-AGILITE.md, VIDEO_SCRIPT.md
public/         manifest, service worker, icônes
scripts/        génération d'icônes
```

## Tests

```bash
npm test
```

La suite couvre les moteurs de chiffrement (`aesEngine`, `cipherEngine`), le stockage et le coffre (`storage`, `vaultStore`, `vaultTransfer`, `historyStore`), l'export de clé et plusieurs composants. Voir aussi `docs/TESTING.md` (13 cas d'usage).

## Contribuer et signaler

Les contributions sont bienvenues — voir [`CONTRIBUTING.md`](CONTRIBUTING.md). Pour une faille de sécurité, ne créez **pas** d'issue publique : suivez [`SECURITY.md`](SECURITY.md). La communauté adhère au [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).

## Statut

Projet en développement actif, pré-1.0. Licence [MIT](LICENSE) ; aucune garantie (voir la section Licence).

## Licence

[MIT](LICENSE) © 2026 Rhetice Darkshade (DRhetice).

Vous êtes libre d'utiliser, copier, modifier, fusionner, publier, distribuer, sous-licencier et/ou vendre des copies du logiciel, à condition de conserver la mention de copyright et cette licence. Le logiciel est fourni « en l'état », sans garantie d'aucune sorte.
