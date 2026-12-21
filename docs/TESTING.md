# CRYPTOSYNC — Cas d'utilisation & Scénarios de test

> Version : **v0.3.0**
> Date : 2026-08-26

---

## 1. Cas d'utilisation

### CU-01 : Générer une clé de chiffrement

| Champ | Valeur |
|---|---|
| **Acteur** | Utilisateur |
| **Précondition** | Application ouverte sur `/` |
| **Objectif** | Générer une clé (lettre A–Z) et un Style Code pour chiffrer/déchiffrer |
| **Scénario nominal** | 1. L'utilisateur sélectionne une lettre (A–Z) via le sélecteur scrollable |
| | 2. La Stream Key et le Style Code se mettent à jour instantanément |
| | 3. La barre d'entropie reflète la robustesse |
| | 4. L'utilisateur copie ou partage la clé via le bouton Export |
| **Résultat attendu** | Clé copiée dans le presse-papier ou envoyée via Web Share API |
| **Postcondition** | Clé enregistrée dans localStorage comme clé active |

### CU-02 : Chiffrer un message (César Dynamique)

| Champ | Valeur |
|---|---|
| **Acteur** | Utilisateur |
| **Précondition** | Clé active définie |
| **Objectif** | Chiffrer du texte en temps réel |
| **Scénario nominal** | 1. L'utilisateur tape du texte dans le champ de saisie |
| | 2. Le chiffrement s'applique automatiquement (debounce 300ms) |
| | 3. Le résultat apparaît dans le panneau de sortie |
| | 4. L'utilisateur copie le texte chiffré |
| **Résultat attendu** | Texte chiffré cohérent, pivot active au `.`, casse préservée |
| **Variantes** | - Changer la clé → le résultat change |
| | - Changer le protocole → le résultat change |
| | - Texte vide → aucun résultat |

### CU-03 : Chiffrer avec AES-256-GCM

| Champ | Valeur |
|---|---|
| **Acteur** | Utilisateur |
| **Objectif** | Utiliser le chiffrement fort |
| **Scénario** | 1. Sélectionner "AES-256-GCM" dans le sélecteur de protocole — la clé César pré-remplie (une lettre) est effacée |
| | 2. Saisir une phrase secrète d'au moins 8 caractères (sensible à la casse, non transformée en majuscules) |
| | 3. Taper du texte |
| | 4. Le résultat commence par `CS1:` (format salt:iv:ciphertext en base64) |
| **Résultat attendu** | Chaque exécution produit un résultat différent (IV aléatoire) |
| **Cas d'erreur** | Phrase < 8 caractères ou vide → aucun chiffré produit, message « Phrase secrète trop courte » (bouton et saisie en direct) ; `encryptAes` lève `AesPassphraseError` |
| **Compatibilité** | Le déchiffrement reste permissif : un jeton `CS1:` produit avant cette règle avec une phrase courte reste lisible |

### CU-04 : Chiffrer avec Vigenère

| Champ | Valeur |
|---|---|
| **Acteur** | Utilisateur |
| **Objectif** | Utiliser un chiffrement polyalphabétique |
| **Scénario** | 1. Sélectionner "Vigenère" |
| | 2. Saisir une clé mot (ex: "SECRET") |
| | 3. Chaque lettre de la clé décale la lettre correspondante du plaintext |
| **Résultat attendu** | Round-trip : `vigenereDecrypt(vigenereEncrypt(text, key), key) === text` |

### CU-05 : Chiffrer avec XOR

| Champ | Valeur |
|---|---|
| **Acteur** | Utilisateur |
| **Objectif** | Chiffrer par XOR avec sortie hexadécimale |
| **Scénario** | 1. Sélectionner "XOR" |
| | 2. Saisir une clé |
| | 3. Le résultat est en hex préfixé `XOR:` |
| **Résultat attendu** | Round-trip parfait, supporte caractères spéciaux et emojis |

### CU-06 : Déchiffrer un message

| Champ | Valeur |
|---|---|
| **Acteur** | Utilisateur |
| **Précondition** | Texte chiffré et clé disponibles |
| **Scénario** | 1. Coller le texte chiffré dans le champ de saisie |
| | 2. Sélectionner le même protocole utilisé pour le chiffrement |
| | 3. Le texte déchiffré apparaît |
| | 4. La barre d'intégrité affiche 100% si le déchiffrement est valide |
| **Résultat attendu** = texte original |

### CU-07 : Sauvegarder un vault

| Champ | Valeur |
|---|---|
| **Acteur** | Utilisateur |
| **Précondition** | Clé active définie |
| **Scénario** | 1. Aller sur `/vault` |
| | 2. Cliquer "Ajouter un style" |
| | 3. Remplir le formulaire (nom, clé, lettre, icône) |
| | 4. Valider |
| **Résultat attendu** | Vault sauvegardé dans IndexedDB, visible dans la liste |

### CU-08 : Restaurer un vault

| Champ | Valeur |
|---|---|
| **Acteur** | Utilisateur |
| **Précondition** | Vaults existants |
| **Scénario** | 1. Cliquer sur un vault |
| | 2. La clé du vault devient la clé active |
| | 3. La lettre de décalage est restaurée |
| **Résultat attendu** | Navigation vers `/encrypt` avec la clé du vault pré-remplie |

### CU-09 : Thème clair / sombre

| Champ | Valeur |
|---|---|
| **Acteur** | Utilisateur |
| **Scénario** | 1. Cliquer l'icône soleil/lune dans le header |
| | 2. L'application bascule immédiatement |
| | 3. Rafraîchir → le thème est restauré |
| **Résultat attendu** | Toutes les pages s'adaptent, pas de flash de l'autre thème au chargement |

### CU-10 : Historique des messages

| Champ | Valeur |
|---|---|
| **Acteur** | Utilisateur |
| **Précondition** | Au moins 1 message chiffré/déchiffré |
| **Scénario** | 1. Chiffrer un message |
| | 2. Le panneau Historique apparaît en bas de la page |
| | 3. Développer/réduire le panneau |
| | 4. Vider l'historique |
| **Résultat attendu** | L'historique se vide, refermer l'onglet efface tout |

### CU-11 : Partage P2P (créer un salon)

| Champ | Valeur |
|---|---|
| **Acteur** | Hôte |
| **Objectif** | Initier une connexion P2P |
| **Scénario** | 1. Aller sur `/share` |
| | 2. Cliquer "Créer un salon" |
| | 3. Un QR code et un texte de signal s'affichent |
| | 4. Copier ou scanner le QR code |
| | 5. Coller la réponse du guest |
| | 6. La connexion s'établit |
| **Résultat attendu** | Chat temps réel fonctionnel |

### CU-12 : Partage P2P (rejoindre)

| Champ | Valeur |
|---|---|
| **Acteur** | Guest |
| **Scénario** | 1. Aller sur `/share` |
| | 2. Cliquer "Rejoindre" |
| | 3. Coller l'offre de l'hôte |
| | 4. Un QR code de réponse s'affiche |
| | 5. L'envoyer à l'hôte |
| **Résultat attendu** | Connexion établie, messages échangeables |

### CU-13 : Installation PWA

| Champ | Valeur |
|---|---|
| **Acteur** | Utilisateur mobile/desktop |
| **Précondition** | Navigateur supporte `beforeinstallprompt` |
| **Scénario** | 1. Le banner d'installation s'affiche |
| | 2. Cliquer "Installer" |
| | 3. L'app s'installe sur l'appareil |
| | 4. En mode standalone, le badge "Installée" s'affiche |
| **Résultat attendu** | L'app fonctionne hors-ligne |

---

## 2. Matrice de couverture

| Fonctionnalité | Test unitaire | Test E2E | Test visuel |
|---|---|---|---|
| César Dynamique | ✅ cipherEngine.test | ✅ CU-02 | ✅ |
| César Standard | ✅ cipherEngine.test | ✅ CU-02 | ✅ |
| Mode Hybride | ✅ cipherEngine.test | ✅ CU-02 | ✅ |
| Vigenère | ✅ cipherEngine.test | ✅ CU-04 | ✅ |
| XOR | ✅ cipherEngine.test | ✅ CU-05 | ✅ |
| AES-256-GCM | ✅ aesEngine.test | ✅ CU-03 | ✅ |
| Vault CRUD | ✅ vaultStore.test | ✅ CU-07/08 | ✅ |
| Historique | ✅ historyStore.test | ✅ CU-10 | ✅ |
| Thème | — | ✅ CU-09 | ✅ |
| P2P | — | ✅ CU-11/12 | ✅ |
| Storage | ✅ storage.test | ✅ | ✅ |
| Export/Share | ✅ exportKey.test | ✅ | ✅ |
| Toast | ✅ Toast.test | ✅ | ✅ |
| KeySelector | ✅ KeySelector.test | ✅ | ✅ |
| SecurityBar | ✅ SecurityBar.test | ✅ | ✅ |
| InstallPrompt | ✅ InstallPrompt.test | ✅ CU-13 | ✅ |
