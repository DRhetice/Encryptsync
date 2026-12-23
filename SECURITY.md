# Sécurité

## Signaler une vulnérabilité

**Ne créez pas d'issue publique** pour une faille de sécurité.

Utilisez l'onglet **Security → Report a vulnerability** du dépôt (GitHub Private Vulnerability Reporting), ou à défaut ouvrez une issue minimale demandant un contact privé. Merci d'inclure :

- le composant touché (page, module `lib/…`, algorithme) ;
- une description du problème et son impact ;
- les étapes de reproduction ou une preuve de concept (sans données personnelles réelles).

Objectif de réponse : **72 heures**. Un correctif ou un plan est ensuite communiqué avant toute divulgation publique.

## Périmètre

**Dans le périmètre** : le code de ce dépôt (moteurs `aesEngine`, `cipherEngine`, stockage local, coffre, partage P2P, service worker) et le déploiement de référence `https://encryptsync.therhprojects.online`.

**Hors périmètre** : les limitations documentées (César, Vigenère et XOR sont pédagogiques et non sécurisés ; les clés de vault sont stockées en clair dans le navigateur ; `/share` utilise un serveur STUN public).

## Rappel du modèle de sécurité

- Tout le chiffrement se fait **dans le navigateur** (WebCrypto). Aucun texte clair, aucune phrase secrète et aucune clé ne sont envoyés à un serveur.
- **AES-256-GCM** (`CS1:…`, PBKDF2-HMAC-SHA-256, 210 000 itérations, sel 16 octets, IV 12 octets neufs à chaque chiffrement) est le seul mode destiné à protéger un vrai secret.
- Les modes César / Vigenère / XOR sont des démonstrations : **ne pas s'en servir pour un secret réel**.
- Les vaults (clé, lettre, nom) sont stockés en clair dans `IndexedDB` du navigateur : protégez votre appareil.
- Le dépôt ne contient aucun secret, token ou clé d'API.

## Versions

Le projet est en pré-1.0 : seule la dernière version de `main` (déploiement de référence) reçoit les correctifs de sécurité.
