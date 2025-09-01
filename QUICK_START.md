# 🚀 Guide de Démarrage Rapide - SMT Frontend

## Installation Express

### Option 1: Script d'installation automatique
```bash
./install.sh
```

### Option 2: Installation manuelle
```bash
# 1. Installer les dépendances
npm install

# 2. Créer le fichier .env.local
echo "NEXT_PUBLIC_API_URL=http://localhost:8080/api" > .env.local

# 3. Démarrer l'application
npm run dev
```

## 🎯 Fonctionnalités Principales

### ✅ Implémentées
- **Tableau de bord** avec statistiques en temps réel
- **Gestion des entreprises** (liste, création, modification, suppression)
- **Gestion des utilisateurs** avec rôles
- **Gestion des mouvements** de trésorerie
- **Interface responsive** et moderne
- **Recherche et filtrage** avancés
- **Validation des données** côté client
- **Notifications** en temps réel

### 🔄 En cours de développement
- **Rapports SMT** avec validation
- **Journal d'audit** complet
- **Graphiques** et visualisations
- **Authentification** et autorisation

## 📱 Pages Disponibles

| Page | URL | Description |
|------|-----|-------------|
| Tableau de bord | `/` | Vue d'ensemble avec statistiques |
| Entreprises | `/entreprises` | Gestion des entreprises |
| Nouvelle entreprise | `/entreprises/nouveau` | Création d'entreprise |
| Utilisateurs | `/utilisateurs` | Gestion des utilisateurs |
| Mouvements | `/mouvements` | Gestion des mouvements financiers |

## 🔧 Configuration Backend

Assurez-vous que votre backend Spring Boot :

1. **Est en cours d'exécution** sur `http://localhost:8080`
2. **A CORS configuré** pour accepter les requêtes depuis `http://localhost:3000`
3. **Expose les endpoints** suivants :
   - `/api/entreprises`
   - `/api/utilisateurs`
   - `/api/mouvements`
   - `/api/rapports`
   - `/api/audits`

## 🎨 Interface Utilisateur

### Design System
- **Couleurs** : Bleu primaire (#3B82F6), Gris secondaire (#64748B)
- **Typographie** : Inter (Google Fonts)
- **Composants** : Tailwind CSS avec classes utilitaires
- **Icônes** : Heroicons (24px outline)

### Responsive Design
- **Mobile** : Navigation hamburger, tableaux scrollables
- **Tablet** : Layout adaptatif
- **Desktop** : Sidebar fixe, tableaux complets

## 📊 Fonctionnalités Avancées

### Validation des Données
- **NIF** : 13 chiffres requis
- **Email** : Format valide
- **Téléphone** : Format malgache (+261 ou 0)
- **Montants** : Nombres positifs

### Formatage
- **Devise** : Ariary (MGA) avec séparateurs de milliers
- **Dates** : Format français (dd/MM/yyyy)
- **Heures** : Format 24h (HH:mm)

### Recherche et Filtrage
- **Recherche en temps réel** dans les tableaux
- **Filtres multiples** (statut, type, rôle, etc.)
- **Tri des colonnes** (à implémenter)

## 🚀 Commandes Utiles

```bash
# Développement
npm run dev          # Démarrer le serveur de développement
npm run build        # Construire pour la production
npm run start        # Démarrer le serveur de production
npm run lint         # Vérifier le code avec ESLint

# Installation
npm install          # Installer les dépendances
npm update           # Mettre à jour les dépendances
```

## 🔍 Débogage

### Problèmes Courants

1. **Erreur CORS** : Vérifiez la configuration CORS du backend
2. **API non accessible** : Vérifiez que le backend est en cours d'exécution
3. **Erreurs de validation** : Vérifiez les formats des données

### Outils de Développement
- **Console navigateur** : Erreurs JavaScript et requêtes API
- **Network tab** : Requêtes HTTP et réponses
- **React DevTools** : Inspection des composants

## 📈 Prochaines Étapes

1. **Tester l'application** avec des données réelles
2. **Implémenter les pages manquantes** (rapports, audit)
3. **Ajouter l'authentification** et la gestion des sessions
4. **Optimiser les performances** (lazy loading, pagination)
5. **Ajouter des tests** unitaires et d'intégration

## 🆘 Support

- **Documentation complète** : Voir `README.md`
- **Issues** : Créer une issue sur GitHub
- **Questions** : Contacter l'équipe de développement

---

**🎉 Prêt à utiliser ! Ouvrez http://localhost:3000 pour commencer.**
