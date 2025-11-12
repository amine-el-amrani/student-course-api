# Pull request

Réalisation du "A faire dans le README" principale

## Type de changement

- [x] Correction des tests existants
- [x] Ajout de nouveaux tests
- [x] Mise en place de ESLint et Prettier
- [x] Intégration de qualité et test dans la CI
- [x] Finalisation de la documentation Swagger
- [x] Intégration de Codacy

## Description détaillée

Correction des tests créant des erreurs.  
Ajout de nouveaux test afin d'atteindre + de 90% de test valider.  
Mise en place de ESLint et Prettier pour la qualité du code.  
Implémentation du Swagger avec l'ajout du swagger pour la route students et ajout d'autres fonctionnalté sur l'api-doc.  
Ajout de Codacy dans le repository

## Vérification locale

1. Installer les dépendances : `npm ci`
2. Lancer les tests : `npm test`
3. Linter : `npm run lint`
4. Vérifier le format : `npm run format:check`
5. Démarrer l'API : `npm run dev` et tester les endpoints

## Checklist qualité

- [X] Les tests unitaires et d'intégration passent localement
- [X] Nouvelle couverture de tests
- [X] ESLint exécuté et corrections effectuées si nécessaire
- [X] Prettier exécuté / format ok
- [X] Documentation mise à jour
