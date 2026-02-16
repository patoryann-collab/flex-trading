// Service de gestion des transactions avec localStorage
// Pour FlexiTrading - Passerelle de dépôt Deriv pour les Congolais

class TransactionService {
  constructor() {
    this.storageKey = 'flextrading_transactions';
    this.initializeStorage();
  }

  // Initialiser le stockage local
  initializeStorage() {
    if (!localStorage.getItem(this.storageKey)) {
      localStorage.setItem(this.storageKey, JSON.stringify([]));
    }
  }

  // Générer un ID unique pour la transaction partenaire
  generateTransactionId(type = 'DEP') {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `FT${type}${timestamp}${random}`;
  }

  // Ajouter une nouvelle transaction
  addTransaction(transactionData) {
    const transactions = this.getTransactions();
    const newTransaction = {
      id: this.generateTransactionId(transactionData.type),
      type: transactionData.type, // 'depot' ou 'retrait'
      derivId: transactionData.derivId,
      amount: transactionData.amount,
      amountFCFA: transactionData.amountFCFA,
      method: transactionData.method, // 'Orange', 'Airtel', 'M-Pesa'
      phone: transactionData.phone,
      status: 'pending', // pending, completed, failed, cancelled
      partnerId: this.generateTransactionId('PART'),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      monetbilPaymentRef: transactionData.monetbilPaymentRef || null,
      monetbilUrl: transactionData.monetbilUrl || null
    };

    transactions.push(newTransaction);
    localStorage.setItem(this.storageKey, JSON.stringify(transactions));
    
    return newTransaction;
  }

  // Récupérer toutes les transactions
  getTransactions() {
    try {
      return JSON.parse(localStorage.getItem(this.storageKey) || '[]');
    } catch (error) {
      console.error('Erreur lors de la récupération des transactions:', error);
      return [];
    }
  }

  // Récupérer les transactions par ID Deriv
  getTransactionsByDerivId(derivId) {
    const transactions = this.getTransactions();
    return transactions.filter(tx => tx.derivId === derivId);
  }

  // Mettre à jour le statut d'une transaction
  updateTransactionStatus(transactionId, status, additionalData = {}) {
    const transactions = this.getTransactions();
    const transactionIndex = transactions.findIndex(tx => tx.id === transactionId);
    
    if (transactionIndex !== -1) {
      transactions[transactionIndex].status = status;
      transactions[transactionIndex].updatedAt = new Date().toISOString();
      
      // Ajouter les données supplémentaires
      Object.assign(transactions[transactionIndex], additionalData);
      
      localStorage.setItem(this.storageKey, JSON.stringify(transactions));
      return transactions[transactionIndex];
    }
    
    return null;
  }

  // Récupérer les statistiques
  getStats() {
    const transactions = this.getTransactions();
    const today = new Date().toDateString();
    
    const todayTransactions = transactions.filter(tx => 
      new Date(tx.createdAt).toDateString() === today
    );

    const stats = {
      totalDepot: todayTransactions
        .filter(tx => tx.type === 'depot' && tx.status === 'completed')
        .reduce((sum, tx) => sum + parseFloat(tx.amount), 0),
      totalRetrait: todayTransactions
        .filter(tx => tx.type === 'retrait' && tx.status === 'completed')
        .reduce((sum, tx) => sum + parseFloat(tx.amount), 0),
      enAttente: transactions.filter(tx => tx.status === 'pending').length,
      totalTransactions: transactions.length,
      completedToday: todayTransactions.filter(tx => tx.status === 'completed').length
    };

    return stats;
  }

  // Supprimer une transaction
  deleteTransaction(transactionId) {
    const transactions = this.getTransactions();
    const filteredTransactions = transactions.filter(tx => tx.id !== transactionId);
    localStorage.setItem(this.storageKey, JSON.stringify(filteredTransactions));
    return true;
  }

  // Vider toutes les transactions (utilitaire pour le développement)
  clearAllTransactions() {
    localStorage.setItem(this.storageKey, JSON.stringify([]));
  }
}

export default new TransactionService();
