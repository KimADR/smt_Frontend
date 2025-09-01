#!/bin/bash

echo "🚀 Installation du frontend SMT..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js n'est pas installé. Veuillez installer Node.js 18+ d'abord."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ est requis. Version actuelle: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) détecté"

# Install dependencies
echo "📦 Installation des dépendances..."
npm install

if [ $? -eq 0 ]; then
    echo "✅ Dépendances installées avec succès"
else
    echo "❌ Erreur lors de l'installation des dépendances"
    exit 1
fi

# Create .env.local file if it doesn't exist
if [ ! -f .env.local ]; then
    echo "🔧 Création du fichier .env.local..."
    cat > .env.local << EOF
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:8080/api

# Application Configuration
NEXT_PUBLIC_APP_NAME=SMT - Système de Management de Trésorerie
NEXT_PUBLIC_APP_VERSION=1.0.0

# Development Configuration
NODE_ENV=development
EOF
    echo "✅ Fichier .env.local créé"
else
    echo "ℹ️  Fichier .env.local existe déjà"
fi

echo ""
echo "🎉 Installation terminée avec succès!"
echo ""
echo "📋 Prochaines étapes:"
echo "1. Assurez-vous que votre backend Spring Boot est en cours d'exécution sur http://localhost:8080"
echo "2. Démarrez le serveur de développement: npm run dev"
echo "3. Ouvrez http://localhost:3000 dans votre navigateur"
echo ""
echo "🔧 Commandes utiles:"
echo "  npm run dev     - Démarrer le serveur de développement"
echo "  npm run build   - Construire pour la production"
echo "  npm run start   - Démarrer le serveur de production"
echo "  npm run lint    - Vérifier le code avec ESLint"
echo ""
