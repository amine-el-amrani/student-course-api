# Documentation Technique - StudentCourseAPI

Projet back-end (Node.js/Express) développé pour le module **Tests et Qualité**.

Ce document sert de référence technique pour l'architecture, la qualité du code, le pipeline CI/CD et l'utilisation de l'API. L'objectif principal était de mettre en œuvre les bonnes pratiques de développement, d'assurer une couverture de tests robuste et d'intégrer une chaîne de qualité complète.

---

## 1. 🚀 Démarrage et Installation

### Prérequis
* Node.js (version 18 ou supérieure)
* npm

### Commandes Clés

| Commande | Rôle |
| :--- | :--- |
| `npm install` | Installe toutes les dépendances du projet. |
| `npm run dev` | Lance l'API en mode développement (utilise `nodemon`). |
| `npm test` | Exécute la suite complète de tests (Jest) et génère le rapport de couverture. |
| `npm run lint` | Exécute ESLint pour vérifier la qualité du code. |
| `npm run format` | Exécute Prettier pour reformater et standardiser le code. |

L'API est accessible sur : `http://localhost:3000`.

---

## 2. 🛡️ Qualité de Code et CI/CD

### 2.1. Pipeline GitHub Actions (`.github/workflows/ci.yml`)

Le workflow d'Intégration Continue est déclenché sur chaque `push` et `pull_request` vers la branche `master`.

**Étapes du workflow :**
1.  **Installation** des dépendances.
2.  **Linting** : Exécute le linter pour vérifier la conformité du code.
3.  **Tests & Couverture** : Exécute Jest et génère le rapport de couverture LCOV.
4.  **Analyse Statique (Codacy)** : Envoie le rapport de couverture LCOV à Codacy via le `CODACY_PROJECT_TOKEN` pour l'analyse des métriques de qualité.

### 2.2. Outils de Qualité (ESLint & Prettier)

La configuration utilise les deux outils de manière complémentaire :

* **ESLint** (`.eslintrc.json`) : Gère les règles de qualité structurelle et les bonnes pratiques. Il est configuré pour intégrer les plugins **Jest** et **Prettier** (via `eslint-config-prettier`) afin de désactiver les règles de formatage conflictuelles.
* **Prettier** (`.prettierrc`) : Gère le formatage pur du code (guillemets simples, point-virgule, tabulation 2 espaces, etc.).

### 2.3. Suite de Tests (Jest)

La suite de tests est essentielle pour valider le comportement de l'application et couvrir les règles métier.

| Type de Test | Fichiers Principaux | Objectif |
| :--- | :--- | :--- |
| **Unitaires** | `storage.test.js` | Valider les fonctions de stockage en mémoire et les règles métier au niveau du service. |
| **Intégration** | `app.test.js`, `students.test.js`, `courses.test.js` | Valider le comportement des endpoints REST (codes HTTP, filtres, pagination, gestion des erreurs API). |

---

## 3. 📝 Documentation et Architecture

### 3.1. Architecture

L'application suit une architecture Modèle-Vue-Contrôleur (MVC) simplifiée :

* **Contrôleurs** (`controllers/`) : Logique métier et gestion des réponses HTTP.
* **Routes** (`routes/`) : Définition des chemins d'accès de l'API.
* **Stockage** (`services/storage.js`) : Service de gestion des données (simulé en mémoire).

### 3.2. Documentation API (Swagger)

La documentation complète et interactive de tous les endpoints de l'API est accessible via Swagger à l'adresse suivante :

* **URL :** `http://localhost:3000/api-docs`

La spécification OpenAPI 3.0 est centralisée et complète dans le fichier **`swagger.json`**.

### 3.3. Règles Métier

* **Unicité :** L'email d'un étudiant doit être unique.
* **Capacité :** Chaque cours est limité à **3 étudiants** maximum.
* **Suppression protégée :** Un étudiant **ne peut pas** être supprimé s'il est inscrit à un cours.
* **Suppression de cours :** Un cours peut être supprimé même s'il contient des inscriptions (celles-ci sont gérées en cascade).

---

## 4. 🔗 Processus de Contribution (Pull Request)

Toute modification doit être soumise via une Pull Request (PR) pour la revue de code. Le template **`.github/pull_request_template.md`** doit être complété en fournissant :

* Une description claire des changements.
* L'état de la **couverture de tests** (avant/après).
* Les instructions spécifiques pour la relecture par le mainteneur.

---

**Ceci conclut la documentation technique de StudentCourseAPI. Le projet est prêt pour la Pull Request finale.**