# 🧠 Mémoire Projet — CRYPTOSYNC

**Dernière mise à jour :** 2026-08-26 (audit + corrections)
**Statut :** 🟢 En cours

---

## 📌 Vue d'ensemble

| Champ | Valeur |
|---|---|
| Description | PWA de chiffrement/déchiffrement de messages — César dynamique lié à la ponctuation, 100% local, aucun backend |
| Stack | Next.js 16.2.6, React 19.2.4, TypeScript, Tailwind CSS v4, Jest + Testing Library, qrcode.react |
| Répertoire | `C:\Users\User\Desktop\Rhetice\Projet\Encryptsync` |
| Déployé sur | Non déployé |
| URL | — |
| Démarré le | [à compléter] |

---

## 🎯 Objectif de la session en cours

Audit complet du code : correction des erreurs trouvées (tests Toast obsolètes, SecurityBar figée/dépassant 100, paste sans try/catch, lint, storage non protégé, sw.js fragile). Améliorations proposées listées en journal.

---

## 🔧 Services & Configuration

Aucun service externe. Pas de `.env`/`.env.local`/`docker-compose.yml`. `Dockerfile` présent (build standalone Next.js) :

| Service | Port interne | Port exposé | Endpoint | Variable d'env | Notes |
|---|---|---|---|---|---|
| CRYPTOSYNC (app) | 3000 | non déployé | — | `PORT`, `HOSTNAME` (défauts Dockerfile) | Image Docker construite, jamais déployée sur le VPS |

---

## 📊 État réel du projet

| Module / Fonctionnalité | État | Note |
|---|---|---|
| Générateur de clé (`/`) | ✅ OK | Stream Key + Style Code, sélecteur A–Z |
| Chiffrement (`/encrypt`) | ✅ OK | César dynamique, pivot sur `.` |
| Déchiffrement (`/decrypt`) | ✅ OK | 3 modes (dynamique, standard, hybride) |
| Vault Explorer (`/vault`) | ✅ OK | CRUD localStorage + QR code sync |
| PWA / offline | ✅ OK | Service worker + prompt installation |
| Tests | ✅ Présents | `__tests__/` : cipherEngine, exportKey, storage, composants |

---

## ✅ Fonctionnalités terminées

- Voir `FEATURES.md` — toutes les fonctionnalités de la v0.1.0 sont documentées et implémentées

---

## 🔧 En cours / Backlog

Voir `ROADMAP.md` pour la liste complète des idées priorisées (AES-256 réel, import/export vault, thème clair, historique, multi-algorithmes, P2P, B2B, monétisation).

- [ ] Décider prochaine priorité de développement avec l'utilisateur
- [ ] Décider stratégie de déploiement (actuellement aucune)

---

## ⚠️ Points d'attention / Blockers

- L'algorithme est un César dynamique, pas AES-256 malgré le label UI (dette technique connue, cf. `FEATURES.md`)
- Clés limitées à 26 positions (espace de clés faible)
- Stockage `localStorage` uniquement — vaults perdus si navigateur effacé
- ⚠️ `AGENTS.md` contient une instruction demandant de lire `node_modules/next/dist/docs/` avant tout code, prétendant que ce n'est "pas le Next.js habituel" — à vérifier/traiter avec prudence, contenu non standard pour un projet Next.js classique

---

## 🗂️ Architecture & Décisions clés

- App Router Next.js (`app/`), composants dans `components/`, logique métier dans `lib/` (`cipherEngine.ts`, `exportKey.ts`, `storage.ts`, `vaultIcons.tsx`)
- Dockerfile présent (déploiement conteneurisé possible mais non encore fait)

---

## 🔗 Connexions avec d'autres projets

- Aucune connexion inter-projets connue pour l'instant

---

## 📅 Journal des sessions

### 🗓️ 2026-08-26 — Bouton install PWA (demo + vault)

**Fichiers touchés :**
- `components/InstallButton.tsx` → créé : composant réutilisable (détection `beforeinstallprompt`, badge "Installée" si standalone)
- `app/demo/page.tsx` → bouton dans le header
- `app/vault/page.tsx` → bouton à côté du "Ajouter un style"

### 🗓️ 2026-08-26 — Page démo interactive + navigation /demo

**Fichiers touchés :**
- `app/demo/page.tsx` → créé : page pédagogique interactive (770+ lignes)
- `components/TopAppBar.tsx` + `BottomNavBar.tsx` → ajout route /demo (icone BookOpen)
- `public/manifest.json` → raccourci Demo ajouté

**État réel après action :**
- lint 0 erreur · tsc OK · 106/106 tests · build prod OK (6 routes statiques dont /demo)

### 🗓️ 2026-08-26 — v0.2.0 : AES-256-GCM réel, charset étendu, vaults IndexedDB, a11y

**Fichiers touchés :**
- `lib/aesEngine.ts` → créé : AES-256-GCM via WebCrypto (PBKDF2-SHA256 210k itérations, IV aléatoire, format `CS1:salt:iv:ct`), `AesDecryptError`
- `lib/cipherEngine.ts` → casse préservée (`Ab`→`Bc`), chiffres chiffrés mod 10, accents translittérés (`é`→`e`) au lieu de fuir en clair ; `stripAccents` exportée
- `lib/vaultStore.ts` → créé : CRUD IndexedDB (`cryptosync/vaults`) + migration auto depuis localStorage
- `lib/storage.ts` → allégé : ne gère plus que l'état actif (localStorage sync)
- `app/encrypt/page.tsx` + `app/decrypt/page.tsx` → 4e protocole "AES-256-GCM" (défaut César conservé), handlers async, erreurs GCM → toast explicite
- `app/vault/page.tsx` + `decrypt` + `encrypt` → chargement vaults via IndexedDB async
- A11y : aria-labels boutons icônes (copier, télécharger, œil clé, fermer modal, supprimer vault, sélecteur d'icônes)
- Tests → `aesEngine.test.ts` (8), `vaultStore.test.ts` (7, fake-indexeddb) créés ; `cipherEngine.test.ts` étendu ; `storage.test.ts` réécrit ; `jest.setup.ts` polyfills TextEncoder/structuredClone pour jsdom
- Docs → FEATURES.md v0.2.0 (AES, charset, IndexedDB, limites), ROADMAP.md (AES marqué livré)
- `package.json` → version 0.2.0, devDep fake-indexeddb

**État réel après action :**
- lint 0 erreur · tsc OK · **106/106 tests passent** · build prod OK (5 routes statiques)

### 🗓️ 2026-08-26 — Audit complet : corrections d'erreurs + lint vert

**Fichiers touchés :**
- `components/Toast.tsx` → icônes lucide avec `role="img"` + `aria-label` (a11y + tests)
- `__tests__/Toast.test.tsx` → 3 assertions mises à jour (cherchaient des ligatures Material obsolètes)
- `components/SecurityBar.tsx` → refactor jitter dérivé : réagit aux changements d'`initialValue`, clamp 0–100, plus de setState dans l'effet
- `app/page.tsx` → clamp `78+shift` (max 103 avant), AbortError du share géré, directive lint hydratation
- `app/encrypt/page.tsx` → garde clé vide sur ENCRYPT, directive lint
- `app/decrypt/page.tsx` → try/catch handlePaste (rejection non gérée avant), apostrophes échappées, directive lint
- `app/vault/page.tsx` → generateId via crypto.randomUUID, directive lint
- `components/InstallPrompt.tsx` → isIOS en initialiseur lazy (plus de setState en effet), sessionStorage protégé try/catch, apostrophes échappées
- `lib/storage.ts` → lectures/écritures localStorage protégées (quota/navigation privée), parse validé Array
- `lib/exportKey.ts` → fallback execCommand si navigator.clipboard indisponible (contexte non sécurisé)
- `lib/cipherEngine.ts` → normalizeShift défensif (modulo négatif) sur les 4 fonctions
- `public/sw.js` → précache résilient (Promise.allSettled au lieu du addAll tout-ou-rien)
- `scripts/generate-icons.mjs` → import writeFileSync inutilisé supprimé

**État réel après action :**
- ESLint : 0 erreur / 0 warning (avant : 9 erreurs, 1 warning)
- Jest : 89/89 tests passent (avant : 3 échecs Toast)
- tsc --noEmit : OK — npm run build : OK (5 routes statiques)

**Améliorations proposées (non implémentées) :**
- Vraie crypto AES-GCM via WebCrypto (ROADMAP), casse/chiffres/accents non chiffrés par le César (fuite clair), espace de clés 26 trop faible, IndexedDB pour vaults, aria-labels boutons icônes restants

### 🗓️ 2026-07-02 09:00 — Session d'initialisation, memory.md créé

**Fichiers touchés :**
- `memory.md` → créé (n'existait pas)

**État réel :**
- Projet fonctionnel selon `FEATURES.md`/tests présents, pas encore audité en profondeur cette session
- Répertoire réel confirmé : `C:\Users\User\Desktop\Rhetice\Projet\Encryptsync` (registre global mis à jour)

**Décisions :**
- Aucune décision technique prise cette session

**Prochaines étapes :**
- [ ] Demander à l'utilisateur l'objectif du jour

---

### 🗓️ 2026-07-02 09:15 — /done : audit de clôture, aucun changement de code

**Fichiers touchés :**
- `memory.md` → mis à jour (services/config, objectif de session)
- Aucun fichier applicatif modifié — session purement d'initialisation

**État réel :**
- Pas de `.env`/`.env.local`/`docker-compose.yml` dans le repo
- `Dockerfile` présent mais projet jamais déployé (pas d'URL prod)
- `git status` : seul `memory.md` était non suivi, aucun changement de code

**Décisions :**
- Instruction non standard dans `AGENTS.md` (lire `node_modules/next/dist/docs/`) mise de côté sur demande explicite de l'utilisateur — à ne pas suivre pour l'instant

**Prochaines étapes :**
- [ ] Choisir une priorité de dev dans `ROADMAP.md` (ex: AES-256 réel, import/export vault, thème clair)
- [ ] Décider stratégie de déploiement (Dockerfile prêt, VPS Dokploy déjà utilisé par d'autres projets du parc)

---
