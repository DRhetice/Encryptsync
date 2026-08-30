# CRYPTOSYNC — Script de présentation vidéo

> **Durée cible** : 5–7 minutes
> **Format** : Screencast avec narration
> **Outil suggéré** : OBS Studio (capture écran) + voix off

---

## 🎬 SCÈNE 1 — Introduction (0:00 – 0:30)

### Visuel
Page d'accueil CRYPTOSYNC, logo animé, dark theme.

### Narration
> "CRYPTOSYNC est une application web de chiffrement de messages, 100% locale — aucune donnée ne quitte jamais votre appareil. Pas de serveur, pas de cloud, pas de compromis sur la vie privée.
> Aujourd'hui, je vais vous montrer comment elle fonctionne, de la génération de clé au partage P2P."

### Actions
- Scrolling lent de la page d'accueil
- Montrer le logo "CRYPTOSYNC" et le sous-titre

---

## 🎬 SCÈNE 2 — Génération de clé (0:30 – 1:15)

### Visuel
Page `/` — sélecteur de lettre, Stream Key, Style Code.

### Narration
> "Tout commence par la génération d'une clé. Vous choisissez une lettre de A à Z — chaque lettre produit un décalage numérique unique. Voici la Stream Key et le Style Code générés. Vous pouvez les copier ou les partager directement."

### Actions
1. Cliquer sur la lettre `M` → montrer la mise à jour
2. Scroller le sélecteur jusqu'à `Z`
3. Cliquer "Copier" → montrer le toast de confirmation
4. Montrer la barre d'entropie

---

## 🎬 SCÈNE 3 — Chiffrement en temps réel (1:15 – 2:30)

### Visuel
Page `/encrypt` — champ de saisie + résultat.

### Narration
> "Passons au chiffrement. Je tape un message ici... et le résultat apparaît instantanément. CRYPTOSYNC utilise un César Dynamique — le décalage pivote à chaque point dans le message."

### Actions
1. Taper `Bonjour le monde. Comment vas-tu aujourd'hui ?`
2. Montrer le résultat qui change en temps réel
3. Cliquer "Copier" le résultat
4. Montrer le toast de confirmation

---

## 🎬 SCÈNE 4 — Les protocoles (2:30 – 3:45)

### Visuel
Page `/encrypt` — sélecteur de protocole.

### Narration
> "CRYPTOSYNC supporte 6 protocoles de chiffrement : le César Dynamique, le César Standard, le Mode Hybride qui pivote sur toute la ponctuation, le Vigenère qui utilise une clé mot, le XOR avec sortie hexadécimale, et le AES-256-GCM — le chiffrement fort réel. Testons le Vigenère :"

### Actions
1. Sélectionner "Vigenère"
2. Taper la clé `SECRET`
3. Taper `Hello World` → montrer le résultat
4. Basculer sur "XOR" → montrer la différence (sortie hex)
5. Basculer sur "AES-256-GCM" → montrer le format `CS1:salt:iv:ct`

---

## 🎬 SCÈNE 5 — Déchiffrement (3:45 – 4:30)

### Visuel
Page `/decrypt`.

### Narration
> "Le déchiffrement fonctionne de la même manière. Je colle le texte chiffré, je sélectionne le bon protocole, et le texte original réapparaît. La barre d'intégrité confirme que le déchiffrement est réussi."

### Actions
1. Coller le texte chiffré de la scène précédente
2. Sélectionner le même protocole
3. Montrer le résultat = texte original
4. Montrer la barre d'intégrité à 100%

---

## 🎬 SCÈNE 6 — Historique (4:30 – 5:00)

### Visuel
Page `/decrypt` — panneau historique en bas.

### Narration
> "Chaque opération est enregistrée dans un historique de session. Vous pouvez voir les derniers messages chiffrés et déchiffrés. L'historique est automatiquement vidé à la fermeture de l'onglet — aucune donnée n'est conservée."

### Actions
1. Montrer le panneau "Historique (N)" en bas
2. Cliquer pour développer
3. Montrer les entrées avec timestamps

---

## 🎬 SCÈNE 7 — Vaults (5:00 – 5:30)

### Visuel
Page `/vault`.

### Narration
> "Les vaults vous permettent de sauvegarder vos clés. Chaque vault a un nom, une icône et une clé. Les vaults sont stockés en IndexedDB — ils persistent même après fermeture du navigateur."

### Actions
1. Montrer la liste des vaults
2. Cliquer "Ajouter un style"
3. Remplir le formulaire
4. Valider → montrer le nouveau vault

---

## 🎬 SCÈNE 8 — Thème clair (5:30 – 5:50)

### Visuel
Header — bouton toggle thème.

### Narration
> "L'application s'adapte à votre préférence avec un thème clair et sombre. Le choix est sauvegardé automatiquement."

### Actions
1. Cliquer l'icône soleil → basculement en thème clair
2. Montrer quelques pages en thème clair
3. Revenir en thème sombre

---

## 🎬 SCÈNE 9 — Partage P2P (5:50 – 6:45)

### Visuel
Page `/share`.

### Narration
> "La fonctionnalité la plus innovante : le partage P2P. Vous pouvez échanger des messages chiffrés directement entre deux appareils via WebRTC — aucun serveur n'est impliqué. L'hôte crée un salon, génère un QR code. L'autre appareil le scanne, et la connexion s'établit. Ensuite, les messages sont échangés en temps réel."

### Actions
1. Montrer l'écran de choix (Créer / Rejoindre)
2. Cliquer "Créer un salon"
3. Montrer le QR code
4. (Optionnel) Montrer un 2e appareil qui scanne
5. Montrer le chat une fois connecté

---

## 🎬 SCÈNE 10 — Démo interactive (6:45 – 7:00)

### Visuel
Page `/demo`.

### Narration
> "Pour explorer le fonctionnement interne, consultez la page démo. Elle explique pas à pas le chiffrement César, le pivot, les algorithmes, le thème, l'historique et le P2P."

### Actions
1. Naviguer vers `/demo`
2. Scroller les sections
3. Montrer les démos interactives

---

## 🎬 SCÈNE 11 — Conclusion (7:00 – 7:15)

### Visuel
Page d'accueil ou logo.

### Narration
> "CRYPTOSYNC — chiffrement local, multi-algorithmes, partage P2P. Pas de serveur. Pas de compromis. Disponible sur github.com/DRhetice/Encryptsync. Merci."

### Actions
1. Afficher l'URL du repo
2. Fade out

---

## 📋 Checklist de production

### Pré-production
- [ ] Installer OBS Studio
- [ ] Configurer la capture écran (1920×1080)
- [ ] Préparer un échantillon de texte pour les démos
- [ ] Installer un 2e appareil (mobile) pour la démo P2P
- [ ] Remplir le vault de test pour la scène 6

### Tournage
- [ ] Scène 1-2 : Accueil + clé (1:15)
- [ ] Scène 3-4 : Chiffrement + protocoles (2:30)
- [ ] Scène 5-6 : Déchiffrement + historique (1:00)
- [ ] Scène 7 : Vaults (0:30)
- [ ] Scène 8 : Thème (0:20)
- [ ] Scène 9 : P2P (0:55)
- [ ] Scène 10-11 : Démo + conclusion (0:30)

### Post-production
- [ ] Ajouter sous-titres
- [ ] Ajouter transitions douces
- [ ] Musique de fond subtile (optionnel)
- [ ] Exporter en 1080p MP4
- [ ] Héberger sur YouTube/Vimeo

---

## 🎯 Points clés à mettre en avant

1. **100% local** — aucune donnée ne quitte l'appareil
2. **6 algorithmes** — du César pédagogique au AES-256-GCM réel
3. **P2P** — partage sans serveur via WebRTC
4. **PWA** — installable, fonctionne hors-ligne
5. **Thème** — adaptatif, persistant
6. **Open source** — code disponible sur GitHub
