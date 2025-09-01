# SMT Frontend - Système de Management de Trésorerie

Une application Next.js moderne pour gérer les mouvements de trésorerie et les rapports SMT.

## 🚀 Fonctionnalités

- **Tableau de bord** avec statistiques en temps réel
- **Gestion des entreprises** (CRUD complet)
- **Gestion des utilisateurs** avec rôles (ADMIN_FISCAL, UTILISATEUR)
- **Mouvements de trésorerie** (Recettes et Dépenses)
- **Rapports SMT** avec validation par agents fiscaux
- **Journal d'audit** pour tracer toutes les actions
- **Interface responsive** et moderne
- **Recherche et filtrage** avancés
- **Validation des données** côté client et serveur

## 🛠️ Technologies utilisées

- **Next.js 14** - Framework React avec App Router
- **TypeScript** - Typage statique
- **Tailwind CSS** - Framework CSS utilitaire
- **React Hook Form** - Gestion des formulaires
- **Axios** - Client HTTP
- **React Hot Toast** - Notifications
- **Heroicons** - Icônes
- **Date-fns** - Manipulation des dates
- **Recharts** - Graphiques (prévu)

## 📋 Prérequis

- Node.js 18+ 
- npm ou yarn
- Backend Spring Boot en cours d'exécution sur `http://localhost:8080`

## 🚀 Installation

1. **Cloner le projet**
```bash
git clone <repository-url>
cd smt-frontend
```

2. **Installer les dépendances**
```bash
npm install
# ou
yarn install
```

3. **Démarrer le serveur de développement**
```bash
npm run dev
# ou
yarn dev
```

4. **Ouvrir l'application**
```
http://localhost:3000
```

## 📁 Structure du projet

```
smt-frontend/
├── app/                    # Pages Next.js (App Router)
│   ├── entreprises/       # Pages de gestion des entreprises
│   ├── mouvements/        # Pages de gestion des mouvements
│   ├── utilisateurs/      # Pages de gestion des utilisateurs
│   ├── rapports/          # Pages de gestion des rapports
│   ├── audit/             # Pages de journal d'audit
│   ├── globals.css        # Styles globaux
│   ├── layout.tsx         # Layout racine
│   └── page.tsx           # Page d'accueil
├── components/            # Composants réutilisables
│   ├── Layout.tsx         # Layout avec navigation
│   └── EntrepriseForm.tsx # Formulaire entreprise
├── services/              # Services API
│   └── api.ts            # Configuration et endpoints API
├── types/                 # Types TypeScript
│   └── index.ts          # Interfaces des entités
├── utils/                 # Utilitaires
│   └── index.ts          # Fonctions utilitaires
└── public/               # Assets statiques
```

## 🔧 Configuration

### Variables d'environnement

Créer un fichier `.env.local` à la racine du projet :

```env
NEXT_PUBLIC_API_URL=http://localhost:8080/api
```

### Configuration de l'API

L'application est configurée pour communiquer avec le backend Spring Boot sur `http://localhost:8080`. Assurez-vous que :

1. Le backend est en cours d'exécution
2. CORS est configuré pour accepter les requêtes depuis `http://localhost:3000`
3. Les endpoints API correspondent à ceux définis dans le backend

## 📱 Pages principales

### Tableau de bord (`/`)
- Vue d'ensemble des statistiques
- Cartes de résumé (entreprises, utilisateurs, mouvements, rapports)
- Aperçu financier (recettes, dépenses, solde)
- Actions rapides

### Entreprises (`/entreprises`)
- Liste des entreprises avec recherche et filtrage
- Création, modification, suppression
- Détails complets (NIF, secteur, chiffre d'affaires)

### Mouvements (`/mouvements`)
- Gestion des mouvements de trésorerie
- Filtrage par type (Recette/Dépense) et entreprise
- Calculs automatiques des totaux

### Utilisateurs (`/utilisateurs`)
- Gestion des utilisateurs avec rôles
- Authentification et autorisation

### Rapports SMT (`/rapports`)
- Génération et validation des rapports
- Workflow de validation par agents fiscaux

### Audit (`/audit`)
- Journal des actions utilisateurs
- Traçabilité complète

## 🎨 Design System

### Couleurs
- **Primary**: Bleu (#3B82F6)
- **Secondary**: Gris (#64748B)
- **Success**: Vert (#10B981)
- **Danger**: Rouge (#EF4444)
- **Warning**: Jaune (#F59E0B)

### Composants
- Boutons avec variantes (primary, secondary, danger)
- Champs de formulaire avec validation
- Tableaux avec tri et filtrage
- Cartes d'information
- Modales et notifications

## 🔒 Sécurité

- Validation côté client et serveur
- Protection CSRF (via Spring Boot)
- Gestion des erreurs API
- Sanitisation des données

## 📊 Fonctionnalités avancées

### Recherche et filtrage
- Recherche en temps réel
- Filtres multiples
- Tri des colonnes

### Validation des données
- Validation des emails
- Validation des NIF (13 chiffres)
- Validation des numéros de téléphone malgaches

### Formatage
- Formatage des montants en Ariary (MGA)
- Formatage des dates en français
- Formatage des numéros de téléphone

## 🚀 Déploiement

### Build de production
```bash
npm run build
npm start
```

### Variables d'environnement de production
```env
NEXT_PUBLIC_API_URL=https://api.votre-domaine.com/api
```

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit les changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📝 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 🆘 Support

Pour toute question ou problème :
- Ouvrir une issue sur GitHub
- Contacter l'équipe de développement

## 🔄 Mise à jour

Pour mettre à jour les dépendances :
```bash
npm update
# ou
yarn upgrade
```

---

**Développé avec ❤️ pour la gestion de trésorerie**
