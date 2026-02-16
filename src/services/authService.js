// Service d'authentification avec stockage local sécurisé
// Pour FlexiTrading - Passerelle de dépôt Deriv pour les Congolais

class AuthService {
  // Clés pour localStorage
  static usersKey = 'flexitrading_users';
  static sessionKey = 'flexitrading_session';
  static currentUserKey = 'flexitrading_current_user';

  // Initialiser le stockage des utilisateurs
  static initializeUsers() {
    if (!localStorage.getItem(this.usersKey)) {
      localStorage.setItem(this.usersKey, JSON.stringify([]));
    }
  }

  // Initialiser le compte admin par défaut
  static initializeAdmin() {
    const users = this.getUsers();
    const adminExists = users.some(user => user.email === 'elda@flexitrading.com');
    
    if (!adminExists) {
      const adminUser = {
        id: 'USR' + Date.now().toString().slice(-9),
        firstName: 'Elda',
        lastName: 'Admin',
        email: 'elda@flexitrading.com',
        password: this.hashPassword('elda123!'), // Mot de passe admin
        phone: '+243000000000',
        derivId: 'ADMIN001',
        createdAt: new Date().toISOString(),
        isActive: true
      };
      
      users.push(adminUser);
      localStorage.setItem(this.usersKey, JSON.stringify(users));
      console.log('Compte administrateur créé avec succès');
    }
  }
  // Générer un ID utilisateur unique
  static generateUserId() {
    return 'USR' + Date.now().toString().slice(-9);
  }

  // Hasher le mot de passe (simple pour le localStorage)
  static hashPassword(password) {
    // Note: Pour la production, utilisez un vrai système de hashage
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
      const char = password.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString();
  }

  // Vérifier la force du mot de passe
  static checkPasswordStrength(password) {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    const checks = [
      { test: password.length >= minLength, message: 'Au moins 8 caractères' },
      { test: hasUpperCase, message: 'Une majuscule' },
      { test: hasLowerCase, message: 'Une minuscule' },
      { test: hasNumbers, message: 'Un chiffre' },
      { test: hasSpecialChar, message: 'Un caractère spécial' }
    ];

    const failedChecks = checks.filter(check => !check.test);
    const strength = failedChecks.length === 0 ? 'strong' : 
                    failedChecks.length <= 2 ? 'medium' : 'weak';

    return { strength, failedChecks, isValid: strength === 'strong' };
  }

  // Vérifier le mot de passe
  static verifyPassword(password, hashedPassword) {
    return this.hashPassword(password) === hashedPassword;
  }

  // Inscrire un nouvel utilisateur
  static register(userData) {
    const users = this.getUsers();
    
    // Vérifier si l'email existe déjà
    if (users.find(user => user.email === userData.email)) {
      return {
        success: false,
        error: 'Cet email est déjà utilisé'
      };
    }

    // Vérifier si le téléphone existe déjà
    if (users.find(user => user.phone === userData.phone)) {
      return {
        success: false,
        error: 'Ce numéro de téléphone est déjà utilisé'
      };
    }

    // Créer le nouvel utilisateur
    const newUser = {
      id: this.generateUserId(),
      firstName: userData.firstName.trim(),
      lastName: userData.lastName.trim(),
      email: userData.email.toLowerCase().trim(),
      phone: userData.phone.trim(),
      derivId: userData.derivId.trim().toUpperCase(),
      password: this.hashPassword(userData.password),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isActive: true,
      role: 'user',
      preferences: {
        language: 'fr',
        currency: 'USD',
        notifications: true
      }
    };

    users.push(newUser);
    localStorage.setItem(this.usersKey, JSON.stringify(users));

    // Connecter automatiquement l'utilisateur
    AuthService.login(userData.email, userData.password, false);

    return {
      success: true,
      user: AuthService.sanitizeUser(newUser)
    };
  }

  // Connecter un utilisateur
  static login(email, password, rememberMe = false) {
    const users = this.getUsers();
    const user = users.find(u => u.email === email.toLowerCase().trim());

    if (!user) {
      return {
        success: false,
        error: 'Email ou mot de passe incorrect'
      };
    }

    if (!user.isActive) {
      return {
        success: false,
        error: 'Votre compte a été désactivé'
      };
    }

    if (!this.verifyPassword(password, user.password)) {
      return {
        success: false,
        error: 'Email ou mot de passe incorrect'
      };
    }

    // Créer la session
    const session = {
      userId: user.id,
      token: this.generateSessionToken(),
      expiresAt: rememberMe ? 
        new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() : // 30 jours
        new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 heures
      rememberMe: rememberMe
    };

    localStorage.setItem(this.sessionKey, JSON.stringify(session));
    localStorage.setItem(this.currentUserKey, JSON.stringify(this.sanitizeUser(user)));

    return {
      success: true,
      user: this.sanitizeUser(user)
    };
  }

  // Déconnecter l'utilisateur
  static logout() {
    localStorage.removeItem(this.sessionKey);
    localStorage.removeItem(this.currentUserKey);
    return { success: true };
  }

  // Vérifier si l'utilisateur est connecté
  static isAuthenticated() {
    const session = this.getSession();
    const user = this.getCurrentUser();

    if (!session || !user) {
      return false;
    }

    // Vérifier si la session a expiré
    if (new Date(session.expiresAt) < new Date()) {
      this.logout();
      return false;
    }

    return true;
  }

  // Vérifier si l'utilisateur est admin
  static isAdmin() {
    const currentUser = this.getCurrentUser();
    return currentUser && currentUser.email === 'elda@flexitrading.com';
  }

  // Obtenir l'utilisateur actuel
  static getCurrentUser() {
    try {
      const session = this.getSession();
      if (!session) return null;

      const users = this.getUsers();
      return users.find(user => user.id === session.userId) || null;
    } catch (error) {
      console.error('Erreur lors de la récupération de l\'utilisateur actuel:', error);
      return null;
    }
  }

  // Obtenir la session actuelle
  static getSession() {
    try {
      const session = localStorage.getItem(this.sessionKey);
      return session ? JSON.parse(session) : null;
    } catch (error) {
      console.error('Erreur lors de la récupération de la session:', error);
      return null;
    }
  }

  // Obtenir tous les utilisateurs (admin seulement)
  static getUsers() {
    try {
      return JSON.parse(localStorage.getItem(this.usersKey) || '[]');
    } catch (error) {
      console.error('Erreur lors de la récupération des utilisateurs:', error);
      return [];
    }
  }

  // Mettre à jour le profil utilisateur
  static updateProfile(userId, updateData) {
    const users = this.getUsers();
    const userIndex = users.findIndex(u => u.id === userId);

    if (userIndex === -1) {
      return { success: false, error: 'Utilisateur non trouvé' };
    }

    // Mettre à jour les champs autorisés
    const allowedFields = ['firstName', 'lastName', 'phone', 'derivId', 'preferences'];
    const updates = {};

    allowedFields.forEach(field => {
      if (updateData[field] !== undefined) {
        updates[field] = updateData[field];
      }
    });

    users[userIndex] = {
      ...users[userIndex],
      ...updates,
      updatedAt: new Date().toISOString()
    };

    localStorage.setItem(this.usersKey, JSON.stringify(users));

    // Mettre à jour l'utilisateur actuel si c'est lui
    const currentUser = this.getCurrentUser();
    if (currentUser && currentUser.id === userId) {
      localStorage.setItem(this.currentUserKey, JSON.stringify(this.sanitizeUser(users[userIndex])));
    }

    return {
      success: true,
      user: this.sanitizeUser(users[userIndex])
    };
  }

  // Changer le mot de passe
  changePassword(userId, currentPassword, newPassword) {
    const users = this.getUsers();
    const user = users.find(u => u.id === userId);

    if (!user) {
      return { success: false, error: 'Utilisateur non trouvé' };
    }

    if (!this.verifyPassword(currentPassword, user.password)) {
      return { success: false, error: 'Mot de passe actuel incorrect' };
    }

    user.password = this.hashPassword(newPassword);
    user.updatedAt = new Date().toISOString();

    localStorage.setItem(this.usersKey, JSON.stringify(users));

    return { success: true };
  }

  // Supprimer un compte utilisateur
  static deleteAccount(userId, password) {
    const users = this.getUsers();
    const user = users.find(u => u.id === userId);

    if (!user) {
      return { success: false, error: 'Utilisateur non trouvé' };
    }

    if (!this.verifyPassword(password, user.password)) {
      return { success: false, error: 'Mot de passe incorrect' };
    }

    // Supprimer l'utilisateur
    const filteredUsers = users.filter(u => u.id !== userId);
    localStorage.setItem(this.usersKey, JSON.stringify(filteredUsers));

    // Déconnecter si c'est l'utilisateur actuel
    const currentUser = this.getCurrentUser();
    if (currentUser && currentUser.id === userId) {
      this.logout();
    }

    return { success: true };
  }

  // Générer un token de session
  static generateSessionToken() {
    return 'SES' + Date.now() + Math.random().toString(36).substr(2, 16).toUpperCase();
  }

  // Nettoyer les données utilisateur pour l'envoi au frontend
  static sanitizeUser(user) {
    const { password, ...sanitizedUser } = user;
    return sanitizedUser;
  }

  // Valider les données d'inscription
  static validateRegistrationData(userData) {
    const errors = [];

    if (!userData.firstName || userData.firstName.trim().length < 2) {
      errors.push('Le prénom doit contenir au moins 2 caractères');
    }

    if (!userData.lastName || userData.lastName.trim().length < 2) {
      errors.push('Le nom doit contenir au moins 2 caractères');
    }

    if (!userData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userData.email)) {
      errors.push('Email invalide');
    }

    if (!userData.phone || userData.phone.length < 10) {
      errors.push('Numéro de téléphone invalide');
    }

    if (!userData.derivId || !/^CR\d+$/.test(userData.derivId.toUpperCase())) {
      errors.push('ID Deriv invalide (format: CR suivi de chiffres)');
    }

    if (!userData.password || userData.password.length < 6) {
      errors.push('Le mot de passe doit contenir au moins 6 caractères');
    }

    if (userData.password !== userData.confirmPassword) {
      errors.push('Les mots de passe ne correspondent pas');
    }

    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }
}

export default AuthService;
