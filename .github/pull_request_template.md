## 🚀 Description de la Pull Request

### 🎯 Objectifs Atteints

- [ ] Mise en place/Mise à jour d'ESLint et Prettier.
- [ ] Correction / Complétion des tests existants.
- [ ] Ajout de nouveaux tests pour améliorer la couverture.
- [ ] Intégration de l'outil d’analyse statique (Codacy, SonarQube, etc.).
- [x] Finalisation de la documentation Swagger. (Déjà fait dans notre conversation)
- [ ] Autres : __________________

---

## 🧪 Tests

### ✅ Types de tests effectués

- [x] Tests Unitaires
- [x] Tests d'Intégration (API)
- [ ] Tests End-to-End (E2E)
- [ ] Tests Manuels (décrivez ci-dessous)

### 📈 Couverture de Code

| Métrique | Avant PR | Après PR |
| :--- | :--- | :--- |
| **Couverture Totale** | X% | Y% |

### 🔍 Instructions de Test pour le Reviewer

1. Lancez l'application : `npm run dev`
2. Lancez les tests : `npm test`
3. Vérifiez la documentation Swagger sur `/api-docs` pour les endpoints :
    * `GET /students` (vérifier la pagination).
    * `POST /courses/{id}/students/{studentId}` (vérifier l'erreur "Course is full").

---

## 🔗 Liens et Contextes

- **Problème lié (Issue #XX)** :
- **Conflits de merge** : [ ] Non / [ ] Oui (résolus)

## ✍️ Notes au Relecteur

> **Point d'attention :** J'ai mis à jour le fichier `swagger.json` directement, veuillez vérifier la structure des chemins `/students` et `/enrollments`.