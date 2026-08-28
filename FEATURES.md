# CRYPTOSYNC — Fonctionnalités disponibles

> Version actuelle : `0.2.0`  
> Traitement 100% local — aucune donnée ne quitte l'appareil.

---

## 1. Générateur de clé (`/`)

### Ce que ça fait
Génère une clé de chiffrement à partir d'une lettre (A–Z). Chaque lettre produit un décalage numérique (A=1 … Z=26) utilisé comme graine du chiffrement César.

### Composants visuels
- Sélecteur de lettre horizontal scrollable (A–Z)
- Affichage de la **Stream Key** : format `CIPHER-[LETTRE][DÉCALAGE]-SYNC-[CODE]`
- **Style Code** : identifiant lisible ex. `#ALPHA-A00-SYNC`
- Barre de sécurité : Entropie de clé (72–100%), Taux de blocage (94%)
- Bouton export/partage (Web Share API ou copie presse-papier)

### Cas d'utilisation
| Situation | Action |
|-----------|--------|
| Deux personnes veulent chiffrer une conversation | L'une génère une clé lettre `K`, partage la Stream Key via bouton Share, l'autre la reçoit et la tape dans le déchiffreur |
| Générer une nouvelle clé sans perdre les vaults existants | Changer la lettre → nouvelle Stream Key générée instantanément sans effacer le stockage |
| Vérifier la robustesse d'une clé | Lire la barre d'entropie — plus la lettre est éloignée de A, plus le décalage est grand |

---

## 2. Chiffrement (`/encrypt`)

### Ce que ça fait
Chiffre du texte brut avec un **César Dynamique** : le décalage pivote à chaque point (`.`) dans le message.

### Détail de l'algorithme
Quatre protocoles disponibles dans le sélecteur :

| Protocole | Comportement |
|-----------|--------------|
| **César Dynamique** (défaut historique) | Le décalage pivote à chaque point (`.`) du message |
| **César Standard** | Décalage fixe sur tout le message |
| **Mode Hybride** | Pivot sur toute ponctuation `. , ! ? ; : - /` (expérimental) |
| **Vigenère** ✨ v0.3.0 | Chiffrement polyalphabétique — chaque lettre de la clé mot détermine le décalage de la lettre correspondante du plaintext |
| **XOR** ✨ v0.3.0 | Chiffrement bit-à-bit XOR avec clé répétée — sortie en hexadécimal préfixée `XOR:` |
| **AES-256-GCM** ✨ v0.2.0 | Chiffrement fort réel via WebCrypto : PBKDF2-SHA256 (210 000 itérations) + AES-GCM 256 bits, IV aléatoire par message. Sortie au format `CS1:<salt>:<iv>:<ciphertext>` en base64 |

### Couverture des caractères (v0.2.0)
- Lettres : décalées avec **préservation de la casse** (`Ab` → `Bc`)
- **Chiffres 0–9 : chiffrés** (rotation mod 10) — auparavant laissés en clair
- **Accents translittérés** (`é` → `e`, `È` → `E`) puis chiffrés — auparavant laissés en clair
- Autres caractères (espaces, ponctuation non pivot) : conservés tels quels

- Chiffrement calculé en temps réel avec debounce 300 ms

### Interface
- Zone de texte brut avec compteur de caractères
- Champ clé (lettre ou mot → converti en décalage numérique)
- Barre de force : Encryption Strength (85%)
- Bouton copie du résultat chiffré

### Cas d'utilisation
| Situation | Action |
|-----------|--------|
| Envoyer un message confidentiel via un canal non sécurisé (SMS, Discord, email) | Saisir le message → entrer la clé partagée → copier le texte chiffré → coller dans le canal |
| Masquer des notes sensibles (mots de passe, codes) dans un fichier texte | Chiffrer les données → stocker le résultat dans un `.txt` → seul le détenteur de la clé peut lire |
| Tester la robustesse du chiffrement sur différentes longueurs de texte | Observer la variation d'entropie en bas à gauche pendant la saisie |
| Utiliser des points pour renforcer le chiffrement | Insérer des `.` à intervalles réguliers = chaque segment est chiffré avec un décalage différent |

---

## 3. Déchiffrement (`/decrypt`)

### Ce que ça fait
Inverse l'opération de chiffrement. Restitue le texte brut original à partir d'un texte chiffré et de la même clé.

### Modes disponibles
| Mode | Comportement |
|------|-------------|
| **César Dynamique (Ponctuation)** | Pivot sur `.` — à utiliser si le texte a été chiffré avec le mode par défaut |
| **César Standard** | Décalage fixe sur tout le message |
| **Mode Hybride** | Combinaison des deux (expérimental) |
| **AES-256-GCM** ✨ v0.2.0 | Coller le message `CS1:...` + saisir la phrase secrète exacte. Clé fausse ou message corrompu → message d'erreur explicite (authentification GCM) |

### Interface
- Zone texte chiffré + bouton coller depuis presse-papier
- Champ clé avec toggle affichage/masquage
- Barre d'intégrité : 0% avant déchiffrement, 100% si réussi
- Bouton télécharger le résultat (`.txt` — `cryptosync_decrypted.txt`)
- Bouton copier le résultat

### Cas d'utilisation
| Situation | Action |
|-----------|--------|
| Recevoir un message chiffré et le lire | Coller le texte chiffré → entrer la clé reçue → sélectionner le bon mode → lire le résultat |
| Archiver un message déchiffré | Cliquer "Télécharger" → fichier `.txt` sauvegardé localement |
| Déboguer un échec de déchiffrement (mauvaise clé ou mauvais mode) | Tester les 3 modes successivement — si la barre d'intégrité reste à 0%, la clé est fausse |

---

## 4. Vault Explorer (`/vault`)

### Ce que ça fait
Gestionnaire de **profils de chiffrement** persistants. Chaque vault stocke une clé + une lettre d'offset et peut être activé ou partagé via QR code.

### Structure d'un vault
```
id          : identifiant unique (timestamp36 + aléatoire)
name        : nom libre
key         : clé secrète (stockée en majuscules)
offsetLetter: lettre de décalage (A–Z)
icon        : icône parmi 10 options
createdAt   : timestamp de création
```

### Fonctionnalités
- **Créer un vault** : formulaire modal (nom, clé, offset, icône)
- **Activer un vault** : charge la clé + offset dans le contexte actif (utilisable immédiatement en encrypt/decrypt)
- **QR Code de synchronisation** : format `CRYPTOSYNC|KEY:[clé]|OFFSET:[lettre]` — scanner = importer le vault sur un autre appareil
- **Supprimer un vault** : avec toast de confirmation
- Métriques globales : Encryption Throughput (92%), Hack Attempt Blockrate (99%)
- Stockage : **IndexedDB** (`cryptosync/vaults`) ✨ v0.2.0 — plus robuste et plus volumineux que localStorage. Migration automatique depuis l'ancien `localStorage['cryptosync_vaults']` au premier lancement. L'état "vault actif" reste en localStorage (lecture synchrone à l'hydratation).

### Cas d'utilisation
| Situation | Action |
|-----------|--------|
| Gérer plusieurs contextes de chiffrement (perso, pro, famille) | Créer un vault par contexte avec des clés différentes — basculer en un clic |
| Partager une configuration de chiffrement sans taper la clé manuellement | Afficher le QR du vault → destinataire scanne → vault importé automatiquement |
| Retrouver quelle clé a été utilisée pour un message ancien | Identifier le vault par son nom + date de création |
| Sécurité multi-utilisateurs | Chaque vault = une clé dédiée à un interlocuteur |

---

## 5. PWA & Support hors-ligne

### Ce que ça fait
L'application fonctionne **sans connexion internet** après la première visite.

- Service Worker enregistré automatiquement
- Prompt d'installation sur iOS et Android
- Toutes les fonctions de chiffrement/déchiffrement disponibles offline

### Cas d'utilisation
| Situation | Action |
|-----------|--------|
| Utiliser l'app dans un environnement sans réseau (avion, zone isolée) | Installer l'app avant de partir — fonctionnement complet offline |
| Ajouter l'app à l'écran d'accueil du téléphone | Suivre le prompt d'installation → accès rapide comme une app native |

---

## 6. Partage & Export

### Méthodes disponibles
| Méthode | Où | Format |
|---------|----|--------|
| Web Share API | Page clé, si plateforme supporte | Texte + Stream Key + Style Code |
| Copie presse-papier | Toutes pages | Texte brut |
| Téléchargement `.txt` | Page déchiffrement | `cryptosync_decrypted.txt` |
| QR Code | Page vault | `CRYPTOSYNC\|KEY:...\|OFFSET:...` |

---

## Limites actuelles

| Limitation | Détail |
|------------|--------|
| César | Espace de clés limité (26 décalages) — utiliser le protocole **AES-256-GCM** pour un usage sensible |
| Accents | Translittérés avant chiffrement César (`é` → `e`, non restaurés au déchiffrement) — AES-256 préserve tout |
| Stockage clés | IndexedDB + localStorage — perdus si les données du navigateur sont effacées (penser export/backup) |
| Pas de compte utilisateur | Aucune synchronisation cloud |
| Pas de chiffrement de fichiers | Texte uniquement |
| Pas d'historique | Aucun log des messages chiffrés/déchiffrés |
