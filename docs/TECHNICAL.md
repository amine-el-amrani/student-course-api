# Documentation technique — StudentCourseAPI

---

## Architecture et structure du dépôt

Racine (les fichiers et dossiers essentiels) :

- `src/`
  - `app.js` — configuration Express, chargement des routes et swagger.
  - `controllers/` — logique des endpoints (`studentsController.js`, `coursesController.js`).
  - `routes/` — routeurs Express qui appellent les controllers.
  - `services/` — `storage.js` : implémentation en mémoire des opérations CRUD et d'enrollement.
- `tests/`
  - `unit/` — tests unitaires
  - `integration/` — tests d'intégration
- `swagger.json` — spécification OpenAPI servant l'UI Swagger.
- `.github/workflows/` — CI .
- `package.json` — scripts et dépendances.

## Installation et démarrage

Installation :

```powershell
npm install
```

Démarrer en dev :

```powershell
npm run dev
```

Accéder à l'API localement : `http://localhost:3000`.

Swagger UI : `http://localhost:3000/api-docs`

## Scripts npm utiles

- `npm test` — lance Jest (tests unitaires + intégration).
- `npm run lint` — exécute ESLint.
- `npm run lint:fix` — exécute ESLint avec `--fix`.
- `npm run format` — formate le code avec Prettier.
- `npm run format:check` — vérifie le format sans modifier.
- `npm run dev` — démarre l'app en développement (nodemon si configuré).

### Students

- GET /students — lister les étudiants (pagination / recherche par nom/email).
- POST /students — créer un étudiant. Body: { name, email }
- GET /students/:id — récupérer un étudiant (avec ses cours).
- PUT /students/:id — mettre à jour un étudiant.
- DELETE /students/:id — supprimer un étudiant (bloqué si inscrit à un cours).

### Courses

- GET /courses — lister les cours (pagination / filtre title/teacher).
- POST /courses — créer un cours. Body: { title, teacher }
- GET /courses/:id — récupérer un cours (avec ses étudiants).
- PUT /courses/:id — mettre à jour un cours.
- DELETE /courses/:id — supprimer un cours (bloqué si des étudiants sont inscrits).
- POST /courses/:id/students/:studentId — inscrire un étudiant à un cours.
- DELETE /courses/:id/students/:studentId — désinscrire un étudiant d'un cours.

## Tests (unitaires et d'intégration)

Pour exécuter :

```powershell
npm test
```

Le coverage est généré automatiquement et le rapport se trouve dans `coverage/`.

## Coverage et qualité

- CI : upload du coverage est configurée dans la workflow GitHub Actions.

## Swagger / API docs

- `swagger.json` contient la spécification exposée via `swagger-ui-express` à `/api-docs`.
- Le serveur essaie de générer dynamiquement swagger via `swagger-jsdoc`; si la génération échoue, l'app sert le `swagger.json` statique (fallback implémenté).
- Pour ajouter ou modifier les docs :
  - Mettre à jour `swagger.json`, ou
  - Ajouter/mettre à jour les JSDoc dans les controllers et régénérer.

## Linting / Formatage

- ESLint est configuré. Exécutez :

```powershell
npm run lint
npm run lint:fix
npm run format:check
npm run format
```

## CI (GitHub Actions)

Le workflow `.github/workflows/ci.yml` exécute :
- Install deps
- Lint
- Format check
- Tests
