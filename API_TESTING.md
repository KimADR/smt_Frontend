# Guide de Test des APIs - SMT

## Vue d'ensemble

Ce document explique comment tester le bon fonctionnement de toutes les APIs de votre application SMT (Système de Management de Trésorerie).

## Prérequis

1. **Backend démarré** : Assurez-vous que votre backend Java est démarré sur `http://localhost:8080`
2. **Frontend démarré** : Démarrez votre application Next.js avec `npm run dev`
3. **Authentification** : Connectez-vous à l'application avec un compte valide

## Comment tester les APIs

### 1. Via le composant de test intégré

1. Connectez-vous à l'application
2. Allez sur la page d'accueil (Tableau de bord)
3. Faites défiler jusqu'à la section "Test des APIs"
4. Cliquez sur "Lancer les tests des APIs"
5. Vérifiez les résultats affichés

### 2. Via la console du navigateur

1. Ouvrez les outils de développement (F12)
2. Allez dans l'onglet "Console"
3. Lancez les tests des APIs
4. Vérifiez les logs détaillés

## APIs testées

### ✅ Entreprises API
- **Endpoint** : `GET /api/entreprises`
- **Fonctionnalités** : CRUD complet des entreprises
- **Tests** : Récupération de toutes les entreprises

### ✅ Utilisateurs API
- **Endpoint** : `GET /api/utilisateurs`
- **Fonctionnalités** : CRUD complet des utilisateurs
- **Tests** : Récupération de tous les utilisateurs

### ✅ Mouvements API
- **Endpoint** : `GET /api/mouvements`
- **Fonctionnalités** : CRUD complet des mouvements de trésorerie
- **Tests** : Récupération de tous les mouvements

### ✅ Rapports API
- **Endpoint** : `GET /api/rapports`
- **Fonctionnalités** : CRUD complet des rapports SMT
- **Tests** : Récupération de tous les rapports

### ✅ Audits API
- **Endpoint** : `GET /api/audits`
- **Fonctionnalités** : CRUD complet du journal d'audit
- **Tests** : Récupération de tous les audits

## Codes d'erreur courants

### 401 - Non autorisé
- **Cause** : Token d'authentification manquant ou expiré
- **Solution** : Reconnectez-vous à l'application

### 404 - Non trouvé
- **Cause** : Endpoint inexistant ou ressource introuvable
- **Solution** : Vérifiez l'URL de l'API et l'existence de la ressource

### 500 - Erreur serveur
- **Cause** : Erreur interne du backend
- **Solution** : Vérifiez les logs du serveur backend

### ERR_NETWORK
- **Cause** : Backend non démarré ou inaccessible
- **Solution** : Démarrez votre serveur backend sur le port 8080

## Monitoring en temps réel

Le composant `NetworkStatus` affiche en temps réel :
- ✅ **API accessible** : Tout fonctionne correctement
- ❌ **API inaccessible** : Problème de connexion au backend
- 🔄 **Vérification...** : Test en cours

## Dépannage

### Problème : "API inaccessible"
1. Vérifiez que votre backend est démarré
2. Vérifiez l'URL dans `services/api.ts`
3. Vérifiez que le port 8080 n'est pas bloqué

### Problème : "Session expirée"
1. Reconnectez-vous à l'application
2. Vérifiez que le token est bien stocké dans localStorage

### Problème : Erreurs 400/500
1. Vérifiez les logs du backend
2. Vérifiez la structure des données envoyées
3. Vérifiez la configuration de la base de données

## Tests manuels des endpoints

Vous pouvez également tester manuellement avec des outils comme Postman ou curl :

```bash
# Test de l'API des entreprises
curl -H "Authorization: Bearer YOUR_TOKEN" \
     http://localhost:8080/api/entreprises

# Test de l'API des utilisateurs
curl -H "Authorization: Bearer YOUR_TOKEN" \
     http://localhost:8080/api/utilisateurs
```

## Support

Si vous rencontrez des problèmes :
1. Vérifiez la console du navigateur
2. Vérifiez les logs du backend
3. Utilisez le composant de test intégré
4. Vérifiez la configuration de votre environnement
