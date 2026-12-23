# Contribuer à Encryptsync

Merci de votre intérêt ! Ce dépôt utilise la licence [MIT](LICENSE) : toute contribution est bienvenue, du correctif à la traduction.

## Avant de commencer

- Cherchez d'abord dans les [issues](../../issues) ouvertes ou fermées si le sujet est déjà discuté.
- Pour un changement important (nouveau protocole, changement de format `CS1`, refonte d'une page), ouvrez une **issue de discussion** avant d'écrire le code.
- **Jamais de secret** (clé, phrase secrète, token, capture contenant des données réelles) dans une issue, une PR ou un test. Voir [SECURITY.md](SECURITY.md).

## Mettre en place l'environnement

Prérequis : **Node.js 20+**, npm, git.

```bash
git clone https://github.com/DRhetice/Encryptsync.git
cd Encryptsync
npm ci
npm run dev        # http://localhost:3000
```

Contrôles rapides avant de committer :

```bash
npm run typecheck  # tsc --noEmit
npm run lint       # ESLint
npm test           # Jest (jsdom)
npm run build      # build Next.js
```

## Règles de code

- **100 % local** : aucune requête vers un backend applicatif, aucun analytics, aucun appel réseau ajouté dans le chemin chiffrement/déchiffrement. La seule exception existante est le serveur STUN public de `/share`.
- **Crypto** : ne modifiez pas un algorithme ou un paramètre (itérations PBKDF2, taille de sel/IV) sans discussion préalable — voir [`docs/CRYPTO-AGILITE.md`](docs/CRYPTO-AGILITE.md). Un nouveau format = un nouveau préfixe (ex. `CS2`) + un module dédié, jamais une modification de `CS1`.
- César / Vigenère / XOR sont pédagogiques et **non sécurisés** : ne les présentez jamais comme une protection réelle.
- TypeScript strict, composants en `components/`, logique pure dans `lib/` (testable sans DOM).
- Interface en français ; gardez les libellés clairs et cohérents avec l'existant.

## Tests

Chaque correctif ou fonctionnalité doit venir avec ses tests (`__tests__/`). Un test qui échoue sans votre modification et passe avec elle est le meilleur point de départ d'une PR.

```bash
npm test
npm test -- aesEngine        # un fichier
```

## Pull request

1. Forkez le dépôt (ou créez une branche si vous êtes mainteneur) et partez de `main`.
2. Une PR = un sujet. Décrivez **ce qui change et pourquoi**, citez l'issue liée (`Closes #12`).
3. La CI GitHub Actions (typecheck, lint, tests, build) doit être verte.
4. Un mainteneur relit ; les retours sont discutés dans la PR.

## Signalements

- **Bug** : utilisez le modèle d'issue « Bug », indiquez navigateur/OS et les étapes de reproduction (sans données sensibles).
- **Idée / fonctionnalité** : modèle « Fonctionnalité », décrivez l'usage avant la solution.
- **Vulnérabilité** : **ne l'ouvrez pas en issue publique**, suivez [SECURITY.md](SECURITY.md).

## Conduite

Soyez respectueux et constructif. Toute forme de harcèlement ou de discrimination est exclue : voir [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

En contribuant, vous acceptez que votre contribution soit publiée sous licence MIT.
