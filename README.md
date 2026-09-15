<p align="center">
  <img src="public/icon-192.png" alt="CRYPTOSYNC Logo" width="100" />
</p>

<h1 align="center">CRYPTOSYNC</h1>

<p align="center">
  <strong>Chiffrement local, partage P2P, zéro serveur.</strong><br/>
  <em>Protégez vos messages sans jamais confier vos données à un tiers.</em>
</p>

<p align="center">
  <a href="https://github.com/DRhetice/Encryptsync/actions"><img src="https://img.shields.io/github/actions/workflow/status/DRhetice/Encryptsync/main/ci.yml?branch=main&label=CI&logo=github" alt="CI" /></a>
  <a href="https://github.com/DRhetice/Encryptsync/blob/main/LICENSE"><img src="https://img.shields.io/github/license/DRhetice/Encryptsync" alt="License" /></a>
  <img src="https://img.shields.io/badge/next-16.2-000?logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/react-19.2-61dafb?logo=react" alt="React" />
  <img src="https://img.shields.io/badge/typescript-5.9-3178c6?logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/AES--256--GCM-WebCrypto-00f2ff" alt="AES-256" />
</p>

<p align="center">
  <a href="#installation">Installation</a> •
  <a href="#features">Features</a> •
  <a href="#algorithms">Algorithmes</a> •
  <a href="#architecture">Architecture</a> •
  <a href="#extension">Extension</a> •
  <a href="#contributing">Contribuer</a>
</p>

---

## 🔒 Pourquoi CRYPTOSYNC ?

La plupart des outils de chiffrement vous demandent de **faire confiance à un serveur**. Même Signal stocke vos clés sur leurs serveurs (protocole SERVE). CRYPTOSYNC prend une approche radicalement différente :

| | CRYPTOSYNC | ProtonMail | Signal | Telegram |
|---|---|---|---|---|
| **100% local** | ✅ Aucun serveur | ❌ Serveurs Proton | ❌ SERVE protocol | ❌ Clés serveur |
| **Open source** | ✅ Full code | ✅ | ⚠️ Partiel | ❌ |
| **Multi-algorithmes** | ✅ 6 algorithmes | ❌ PGP uniquement | ❌ Double Ratchet | ❌ MTProto |
| **P2P natif** | ✅ WebRTC data channel | ❌ | ⚠️ Via serveur | ❌ |
| **PWA offline** | ✅ Fonctionne sans internet | ❌ | ❌ | ❌ |
| **Pas d'inscription** | ✅ Zéro compte | ❌ Email requis | ❌ Téléphone | ❌ Téléphone |
| **Gratuit** | ✅ Open source | ⚠️ Freemium | ✅ | ✅ |

---

## ⚡ Installation

### PWA (recommandé)

```bash
# Cloner et installer
git clone https://github.com/DRhetice/Encryptsync.git
cd Encryptsync
npm install
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000) et cliquer **"Installer l'app"**.

### Docker

```bash
docker build -t cryptosync .
docker run -p 3000:3000 cryptosync
```

---

## ✨ Features

### 🔑 Générateur de clé
Sélectionnez une lettre A–Z → Stream Key + Style Code générés instantanément. Partagez via bouton Share ou copie.

### 🔐 Chiffrement temps réel
6 protocoles disponibles — le chiffrement s'applique en live pendant que vous tapez.

### 🛡️ AES-256-GCM réel
Pas un César déguisé. WebCrypto API native : PBKDF2-SHA256 (210k itérations) + AES-GCM 256 bits, IV aléatoire par message.

### 🔄 Vigenère & XOR
Chiffrement polyalphabétique (clé mot) et chiffrement bit-à-bit (sortie hexadécimale).

### 💾 Vaults IndexedDB
Sauvegardez vos clés dans des vaults persistants. Migration automatique depuis localStorage.

### 📜 Historique de session
Chaque opération est enregistrée (sessionStorage). Auto-vidé à la fermeture de l'onglet.

### 🌗 Thème clair / sombre
Adaptatif, persistant, zéro flash au chargement.

### 📱 PWA + Offline
Installable sur mobile et desktop. Fonctionne entièrement hors-ligne après installation.

### 🤝 Partage P2P (WebRTC)
Échangez des messages chiffrés directement entre appareils via Data Channel. QR code ou copie pour le signaling. Aucun serveur impliqué.

### 📊 Barre de sécurité
Visualisation en temps réel de la robustesse de votre clé.

---

## 🔐 Algorithmes

| Algorithme | Type | Clé | Sortie | Sécurité |
|---|---|---|---|---|
| **César Dynamique** | Substitution monoalphabétique | Lettre A–Z | Texte chiffré | ★☆☆☆☆ (pédagogique) |
| **César Standard** | Substitution fixe | Lettre A–Z | Texte chiffré | ★☆☆☆☆ |
| **Mode Hybride** | Substitution + pivot ponctuation | Lettre A–Z | Texte chiffré | ★★☆☆☆ |
| **Vigenère** | Substitution polyalphabétique | Mot-clé | Texte chiffré | ★★★☆☆ |
| **XOR** | Chiffrement bit-à-bit | N'importe quelle clé | Hex `XOR:` | ★★★☆☆ |
| **AES-256-GCM** | Chiffrement symétrique fort | Mot-clé | `CS1:salt:iv:ct` | ★★★★★ |

### Couverture des caractères
- **Lettres** : décalées avec préservation de la casse (`Ab` → `Bc`)
- **Chiffres 0–9** : chiffrés (rotation mod 10)
- **Accents** : translittérés puis chiffrés (`é` → `e` → chiffré)
- **Ponctuation** : conservée (pivot en mode dynamique/hybride)

---

## 🏗️ Architecture

```
├── app/                    # Next.js App Router
│   ├── page.tsx            # Générateur de clé (/)
│   ├── encrypt/page.tsx    # Chiffrement (/encrypt)
│   ├── decrypt/page.tsx    # Déchiffrement (/decrypt)
│   ├── vault/page.tsx      # Vaults (/vault)
│   ├── share/page.tsx      # P2P (/share)
│   ├── demo/page.tsx       # Démo interactive (/demo)
│   └── globals.css         # Variables thème + styles
├── components/
│   ├── ThemeContext.tsx     # Contexte thème dark/light
│   ├── TopAppBar.tsx       # Navigation header
│   ├── BottomNavBar.tsx    # Navigation mobile
│   ├── P2PShare.tsx        # WebRTC P2P
│   ├── HistoryPanel.tsx    # Historique session
│   ├── InstallButton.tsx   # Bouton PWA
│   ├── SecurityBar.tsx     # Barre de sécurité
│   ├── KeySelector.tsx     # Sélecteur A-Z
│   └── Toast.tsx           # Notifications
├── lib/
│   ├── cipherEngine.ts     # César, Vigenère, XOR
│   ├── aesEngine.ts        # AES-256-GCM (WebCrypto)
│   ├── p2p.ts              # WebRTC utilities
│   ├── vaultStore.ts       # IndexedDB CRUD
│   ├── historyStore.ts     # sessionStorage CRUD
│   ├── storage.ts          # localStorage état actif
│   └── exportKey.ts        # Copie / partage clé
├── __tests__/              # 120+ tests Jest
└── public/
    ├── sw.js               # Service Worker
    └── manifest.json       # PWA manifest
```

### Stack technique

| Technologie | Usage |
|---|---|
| Next.js 16 | Framework React, App Router, SSG |
| React 19 | UI, hooks, Server Components |
| TypeScript 5.9 | Typage statique |
| Tailwind CSS v4 | Styling utility-first |
| WebCrypto API | AES-256-GCM, PBKDF2 |
| WebRTC | Data Channel P2P |
| IndexedDB | Stockage vaults |
| sessionStorage | Historique de session |
| Jest + Testing Library | Tests unitaires (120+) |

---

## 🔌 Extension Chrome

Une extension Chrome est incluse dans le dossier `extension/`. Elle permet de chiffrer/déchiffrer directement depuis n'importe quel champ de texte.

### Installation de l'extension

1. Ouvrir `chrome://extensions/`
2. Activer "Mode développeur"
3. Cliquer "Charger l'extension non empaquetée"
4. Sélectionner le dossier `extension/`

### Fonctionnalités
- Chiffrement/déchiffrement en un clic
- Sélection rapide du protocole
- Intégration native (champ contextuel)
- Aucune donnée envoyée — tout reste dans le navigateur

---

## 🧪 Tests

```bash
# Lancer tous les tests
npm test

# Avec couverture
npm run test:coverage

# Watch mode
npm run test:watch
```

| Module | Tests |
|---|---|
| cipherEngine | 30+ |
| aesEngine | 8 |
| vaultStore | 7 |
| historyStore | 5 |
| storage | 6 |
| exportKey | 4 |
| Components (Toast, SecurityBar, KeySelector, InstallPrompt) | 60+ |
| **Total** | **120+** |

---

## 🤝 Contribuer

Les contributions sont les bienvenues ! Voir [CONTRIBUTING.md](CONTRIBUTING.md) pour les directives.

```bash
# Fork le projet
# Créer une branche
git checkout -b feature/amazing-feature

# Commit
git commit -m "feat: add amazing feature"

# Push
git push origin feature/amazing-feature

# Ouvrir une PR
```

---

## 📄 Licence

MIT License — voir [LICENSE](LICENSE) pour les détails.

---

<p align="center">
  <strong>CRYPTOSYNC</strong> — Chiffrement local. Partage P2P. Zéro serveur.<br/>
  <a href="https://github.com/DRhetice/Encryptsync">GitHub</a> •
  <a href="https://github.com/DRhetice/Encryptsync/issues">Issues</a> •
  <a href="https://github.com/DRhetice/Encryptsync/releases">Releases</a>
</p>
