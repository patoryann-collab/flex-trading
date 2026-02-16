# 📈 FlexiTrading

**Passerelle de paiement mobile pour traders Deriv en RDC**

FlexiTrading est une plateforme SaaS qui permet aux traders congolais de recharger facilement leurs comptes Deriv via les solutions de mobile money locales (Orange Money, Airtel Money, M-Pesa).

---

## 🎯 Objectif

Faciliter les dépôts et retraits pour les traders Deriv en République Démocratique du Congo en offrant une solution de paiement rapide, sécurisée et accessible via mobile money.

---

## 🚀 Fonctionnalités

### 👤 Pour les Utilisateurs
- **Inscription sécurisée** avec validation des données
- **Connexion protégée** avec session persistante
- **Dépôts instantanés** via Monetbil API
- **Retraits simplifiés** avec validation admin
- **Tableau de bord personnel** pour suivre ses transactions
- **Historique complet** avec filtres et recherche

### 👨‍💼 Pour l'Administrateur
- **Tableau de bord complet** avec statistiques en temps réel
- **Gestion des utilisateurs** (activer/désactiver/supprimer)
- **Validation des transactions** (approuver/rejeter)
- **Vue globale** de toutes les opérations
- **Recherche avancée** et filtrage multi-critères
- **Interface de contrôle** totale de la plateforme

---

## 🛠 Stack Technique

### Frontend
- **React.js 18** - Interface utilisateur dynamique
- **Vite** - Build tool ultra-rapide
- **React Router DOM** - Navigation client-side
- **Tailwind CSS** - Design moderne et responsive
- **Lucide React** - Icônes professionnelles

### Backend & Services
- **Monetbil API** - Intégration mobile money
- **LocalStorage** - Base de données client-side
- **Authentification locale** - Sécurité sans serveur
- **Gestion de session** - Tokens et expiration

---

## 📋 Prérequis

- Node.js 16+ 
- npm ou yarn
- Navigateur moderne (Chrome, Firefox, Safari, Edge)

---

## 🚀 Installation

```bash
# Cloner le projet
git clone <repository-url>
cd flex-trading

# Installer les dépendances
npm install

# Créer le fichier d'environnement
cp .env.example .env.local

# Configurer les variables Monetbil
# Voir section Configuration
```

---

## ⚙️ Configuration

### Variables d'environnement (`.env.local`)

```env
# Configuration Monetbil
VITE_MONETBIL_SERVICE_ID=votre_service_id
VITE_MONETBIL_API_KEY=votre_cle_api
VITE_MONETBIL_SECRET=votre_secret
VITE_MONETBIL_ENVIRONMENT=test  # test ou production

# URLs de callback
VITE_MONETBIL_SUCCESS_URL=http://localhost:5173/success
VITE_MONETBIL_CANCEL_URL=http://localhost:5173/cancel
VITE_MONETBIL_NOTIFY_URL=http://localhost:5173/notify
```

### Obtenir les clés Monetbil

1. Créer un compte sur [monetbil.com](https://monetbil.com)
2. Créer une nouvelle application
3. Récupérer Service ID, API Key et Secret
4. Configurer les URLs de callback dans votre dashboard Monetbil

---

## 🎮 Démarrage

```bash
# Démarrer le serveur de développement
npm run dev

# L'application sera disponible sur http://localhost:5173
```

---

## 👤 Accès par Défaut

### Administrateur
- **Email**: `elda@flexitrading.com`
- **Mot de passe**: `elda123!`
- **URL**: `/admin-elda-secret`

### Utilisateur de test
- Créer un compte via `/register`
- Ou utiliser les identifiants de votre choix

---

## 🏗 Architecture du Projet

```
src/
├── components/          # Composants réutilisables
│   ├── Navbar.jsx     # Barre de navigation
│   ├── ProtectedRoute.jsx  # Protection des routes
│   └── AdminProtectedRoute.jsx  # Protection admin
├── pages/              # Pages de l'application
│   ├── Home.jsx       # Page d'accueil
│   ├── Login.jsx      # Connexion
│   ├── Register.jsx   # Inscription
│   ├── Depot.jsx      # Dépôt d'argent
│   ├── Retrait.jsx    # Retrait d'argent
│   ├── ClientDashboard.jsx  # Dashboard client
│   └── AdminDashboard.jsx   # Dashboard admin
├── services/           # Services logiques
│   ├── authService.js     # Authentification
│   ├── transactionService.js  # Gestion des transactions
│   └── monetbilService.js    # Intégration Monetbil
├── App.jsx             # Composant principal
└── main.jsx            # Point d'entrée
```

---

## 💡 Flux de Transaction

### Dépôt
1. **Utilisateur** se connecte et choisit "Dépôt"
2. **Formulaire** : Montant, ID Deriv, méthode de paiement
3. **Monetbil** : Redirection vers page de paiement mobile money
4. **Validation** : Admin approuve la transaction
5. **Crédit** : Compte Deriv crédité

### Retrait
1. **Utilisateur** demande un retrait
2. **Validation admin** : Vérification des fonds
3. **Traitement** : Transfert mobile money
4. **Confirmation** : Mise à jour du statut

---

## 🔒 Sécurité

### Authentification
- **Hashage des mots de passe** (algorithme custom)
- **Tokens de session** avec expiration
- **Protection des routes** par rôle
- **Validation des entrées** côté client

### Données
- **Stockage local** sécurisé
- **Isolation des données** par utilisateur
- **Pas de partage d'informations** entre comptes
- **Suppression en cascade** des données utilisateur

---

## 🎨 Interface Utilisateur

### Design
- **Thème sombre** professionnel
- **Responsive design** pour tous les écrans
- **Animations fluides** et transitions
- **Feedback visuel** pour toutes les actions

### Expérience
- **Navigation intuitive** avec breadcrumbs
- **Messages d'erreur** clairs et utiles
- **Chargement asynchrone** des données
- **Recherche et filtrage** en temps réel

---

## 📊 Fonctionnalités Admin

### Gestion des Utilisateurs
- **Vue complète** de tous les comptes
- **Activer/Désactiver** les accès
- **Suppression** avec confirmation
- **Statistiques** d'inscription

### Gestion des Transactions
- **Validation en temps réel**
- **Filtrage par statut** et date
- **Actions groupées** possibles
- **Historique détaillé**

### Tableau de Bord
- **Statistiques en direct**
- **Graphiques et métriques**
- **Alertes et notifications**
- **Export des données**

---

## 🔧 Personnalisation

### Thème et Couleurs
- Modifier les variables Tailwind dans `tailwind.config.js`
- Adapter les couleurs dans les composants
- Personnaliser les animations et transitions

### Intégration Monetbil
- Configurer les méthodes de paiement
- Adapter les messages de confirmation
- Personnaliser les URLs de callback

---

## 🚀 Déploiement

### Production
```bash
# Build pour production
npm run build

# Prévisualiser le build
npm run preview
```

### Hébergement
- **Vercel** : Recommandé pour React
- **Netlify** : Alternative simple
- **GitHub Pages** : Pour les projets publics
- **Serveur dédié** : Pour plus de contrôle

---

## 🐛 Dépannage

### Problèmes Communs

**Erreur "process is not defined"**
- Vérifier les variables d'environnement dans `.env.local`
- Utiliser `import.meta.env` au lieu de `process.env`

**Connexion Monetbil échoue**
- Vérifier les clés API dans le dashboard Monetbil
- Confirmer les URLs de callback configurées

**Transactions n'apparaissent pas**
- Vider le cache localStorage
- Vérifier la console pour les erreurs

---

## 🤝 Contribuer

1. Fork le projet
2. Créer une branche (`git checkout -b feature/nouvelle-fonction`)
3. Commit les changements (`git commit -m 'Ajout de nouvelle fonction'`)
4. Push vers la branche (`git push origin feature/nouvelle-fonction`)
5. Ouvrir une Pull Request

---

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

---

## 📞 Support

- **Email**: support@flexitrading.com
- **Documentation**: [Wiki du projet](https://github.com/votre-repo/flex-trading/wiki)
- **Issues**: [GitHub Issues](https://github.com/votre-repo/flex-trading/issues)

---

## 🙏 Remerciements

- **Monetbil** pour l'API de paiement mobile money
- **Deriv** pour l'inspiration de la plateforme
- **La communauté React** pour les outils et bibliothèques

---

**© 2026 FlexiTrading - Service Indépendant de Passerelle de Paiement**

*Tous droits réservés. FlexiTrading est une marque déposée.*