# 🧪 Données de Test pour Transactions FlexiTrading

Voici les données de test pour essayer complètement la plateforme FlexiTrading.

---

## 👤 Compte Utilisateur de Test

### Inscription
- **Prénom**: Jean
- **Nom**: Mbemba  
- **Email**: `test@flexitrading.com`
- **Téléphone**: `+243812345678`
- **ID Deriv**: `CR123456`
- **Mot de passe**: `Test123!`

### Connexion
- **Email**: `test@flexitrading.com`
- **Mot de passe**: `Test123!`

---

## 💰 Données de Transaction

### Dépôt Test
- **Montant**: `50` USD
- **ID Deriv**: `CR123456`
- **Méthode**: `Orange Money`
- **Téléphone**: `+243812345678`

### Retrait Test  
- **Montant**: `25` USD
- **ID Deriv**: `CR123456`
- **Méthode**: `Airtel Money`
- **Téléphone**: `+243812345678`

---

## 📊 Scénarios de Test Complets

### Scénario 1: Dépôt Simple
1. **Créer compte** avec les données ci-dessus
2. **Se connecter** avec `test@flexitrading.com`
3. **Aller dans "Dépôt"**
4. **Remplir le formulaire**:
   - Montant: 50
   - ID Deriv: CR123456  
   - Méthode: Orange Money
5. **Confirmer** → Redirection Monetbil
6. **Se connecter en admin** pour approuver la transaction

### Scénario 2: Dépôt + Retrait
1. **Se connecter utilisateur**
2. **Faire un dépôt** de 100 USD
3. **Attendre validation admin**
4. **Faire un retrait** de 30 USD
5. **Vérifier l'historique** dans le dashboard client

### Scénario 3: Admin Workflow
1. **Se connecter admin** (`elda@flexitrading.com` / `elda123!`)
2. **Voir les transactions en attente** dans l'onglet "En Attente"
3. **Approuver un dépôt** (bouton ✓ vert)
4. **Rejeter une transaction** (bouton ✗ rouge)
5. **Gérer les utilisateurs** dans l'onglet "Utilisateurs"

---

## 📱 Numéros de Test Mobile Money

### Orange Money
- **Numéro**: `+243812345678`
- **Code PIN**: `1234`
- **Solde**: Suffisant pour les tests

### Airtel Money  
- **Numéro**: `+243898765432`
- **Code PIN**: `5678`
- **Solde**: Suffisant pour les tests

### M-Pesa
- **Numéro**: `+243991122334`
- **Code PIN**: `9012`
- **Solde**: Suffisant pour les tests

---

## 🎯 Points de Test à Vérifier

### Fonctionnalités Utilisateur
- [ ] **Inscription** avec validation des champs
- [ ] **Connexion** avec message d'erreur si mauvais mot de passe
- [ ] **Dépôt** avec redirection Monetbil
- [ ] **Retrait** avec formulaire de demande
- [ ] **Dashboard client** avec historique des transactions
- [ ] **Filtrage** et recherche dans l'historique
- [ ] **Déconnexion** et session persistante

### Fonctionnalités Admin
- [ ] **Connexion admin** avec redirection automatique
- [ ] **Tableau de bord** avec statistiques
- [ ] **Validation des transactions** (approuver/rejeter)
- [ ] **Gestion des utilisateurs** (activer/désactiver/supprimer)
- [ ] **Recherche** avancée dans tous les onglets
- [ ] **Filtrage** par statut des transactions
- [ ] **Vue en temps réel** des nouvelles transactions

### Sécurité
- [ ] **Protection des routes** (redirection si non connecté)
- [ ] **Isolation des données** (chaque utilisateur voit seulement ses transactions)
- [ ] **Session admin** séparée des sessions utilisateur
- [ ] **Messages d'erreur** clairs et sécurisés

---

## 🐛 Problèmes Courants et Solutions

### Si le dépôt ne fonctionne pas
1. **Vérifier les variables Monetbil** dans `.env.local`
2. **Confirmer les URLs de callback** dans dashboard Monetbil
3. **Vérifier la console** pour les erreurs JavaScript

### Si l'admin ne peut pas valider
1. **Se déconnecter/reconnecter** comme admin
2. **Vider le cache** localStorage
3. **Vérifier la console** pour les erreurs

### Si les transactions n'apparaissent pas
1. **Rafraîchir la page** du dashboard
2. **Vérifier le filtre** par statut
3. **Utiliser la recherche** pour trouver la transaction

---

## 📈 Résultats Attendus

### Après Dépôt Validé
- **Dashboard utilisateur**: Transaction avec statut "Complété"
- **Dashboard admin**: Transaction dans l'historique complet
- **Statistiques**: Compteurs mis à jour en temps réel

### Après Retrait Validé  
- **Dashboard utilisateur**: Solde déduit
- **Dashboard admin**: Transaction marquée comme "Complété"
- **Notifications**: Aucune transaction en attente

---

## 🔧 Pour Réinitialiser les Tests

### Vider toutes les données
```javascript
// Dans la console du navigateur
localStorage.clear();
location.reload();
```

### Recréer uniquement les transactions
```javascript
// Garder les utilisateurs, vider les transactions
localStorage.removeItem('flexitrading_transactions');
location.reload();
```

---

**💡 Conseil**: Testez chaque scénario séparément pour bien comprendre le flux complet de la plateforme !
