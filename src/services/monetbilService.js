// Service d'intégration avec l'API Monetbil
// Pour FlexiTrading - Passerelle de dépôt Deriv pour les Congolais

class MonetbilService {
  constructor() {
    // Configuration Monetbil (à remplacer avec vos vraies clés)
    this.serviceKey = import.meta.env.VITE_MONETBIL_SERVICE_KEY || 'YOUR_SERVICE_KEY';
    this.serviceSecret = import.meta.env.VITE_MONETBIL_SERVICE_SECRET || 'YOUR_SERVICE_SECRET';
    this.baseUrl = 'https://api.monetbil.com/v1';
    this.widgetUrl = 'https://www.monetbil.com/pay/v2.1';
  }

  // Convertir montant USD en FCFA (taux à adapter selon vos besoins)
  convertUSDtoFCFA(amountUSD) {
    const rate = 750; // Taux de change approximatif
    return Math.round(amountUSD * rate);
  }

  // Démarrer un paiement Monetbil
  async startPayment(paymentData) {
    try {
      const {
        amount,
        currency = 'XAF',
        phone,
        country = 'CD', // Congo RDC
        derivId,
        type, // 'depot' ou 'retrait'
        method,
        firstName = '',
        lastName = '',
        email = ''
      } = paymentData;

      // Générer une référence de paiement unique
      const paymentRef = `FT${type.toUpperCase()}${Date.now()}`;

      // Préparer les données pour l'API Monetbil
      const monetbilData = {
        amount: amount,
        currency: currency,
        phone: phone,
        country: country,
        locale: 'fr', // Français pour le Congo
        item_ref: derivId,
        payment_ref: paymentRef,
        user: derivId,
        first_name: firstName,
        last_name: lastName,
        email: email,
        return_url: `${window.location.origin}/payment-return`,
        notify_url: `${window.location.origin}/api/payment-notify`,
        logo: `${window.location.origin}/logo.png`
      };

      // Pour le développement, simuler une réponse
      if (this.isDevelopment()) {
        return this.simulatePayment(monetbilData, paymentData);
      }

      // Appel réel à l'API Monetbil
      const response = await fetch(`${this.baseUrl}/payment/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.serviceSecret}`
        },
        body: JSON.stringify(monetbilData)
      });

      if (!response.ok) {
        throw new Error(`Erreur Monetbil: ${response.statusText}`);
      }

      const result = await response.json();
      
      return {
        success: true,
        paymentUrl: result.payment_url || `${this.widgetUrl}/${result.payment_token}`,
        paymentRef: paymentRef,
        transactionId: result.transaction_id
      };

    } catch (error) {
      console.error('Erreur lors du démarrage du paiement:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Simuler un paiement pour le développement
  simulatePayment(monetbilData, originalData) {
    // Générer un token de paiement factice
    const fakeToken = Math.random().toString(36).substring(2, 15);
    
    return {
      success: true,
      paymentUrl: `${this.widgetUrl}/${fakeToken}`,
      paymentRef: monetbilData.payment_ref,
      transactionId: `TX${Date.now()}`,
      simulated: true
    };
  }

  // Vérifier le statut d'un paiement
  async checkPaymentStatus(paymentRef) {
    try {
      if (this.isDevelopment()) {
        // Simuler différents statuts pour le développement
        const statuses = ['pending', 'completed', 'failed'];
        const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
        
        return {
          success: true,
          status: randomStatus,
          message: `Statut simulé: ${randomStatus}`
        };
      }

      const response = await fetch(`${this.baseUrl}/payment/status/${paymentRef}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.serviceSecret}`
        }
      });

      if (!response.ok) {
        throw new Error(`Erreur Monetbil: ${response.statusText}`);
      }

      const result = await response.json();
      
      return {
        success: true,
        status: result.status,
        message: result.message,
        transaction: result.transaction
      };

    } catch (error) {
      console.error('Erreur lors de la vérification du statut:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Valider un numéro de téléphone pour le Congo
  validatePhoneNumber(phone, method) {
    const phonePatterns = {
      'orange': /^(\+243|0)?8[1-5]\d{7}$/,
      'airtel': /^(\+243|0)?9[9]\d{7}$/,
      'mpesa': /^(\+243|0)?9[7-8]\d{7}$/
    };

    const pattern = phonePatterns[method];
    if (!pattern) {
      return { valid: false, message: 'Méthode de paiement non reconnue' };
    }

    const isValid = pattern.test(phone.replace(/\s/g, ''));
    
    if (!isValid) {
      return { 
        valid: false, 
        message: `Format de numéro ${method} invalide. Ex: +24381XXXXXXX pour Orange` 
      };
    }

    return { valid: true };
  }

  // Obtenir les méthodes de paiement disponibles pour le Congo
  getPaymentMethods() {
    return [
      {
        id: 'orange',
        name: 'Orange Money',
        icon: '🟠',
        pattern: '+24381XXXXXXX ou 081XXXXXXX',
        maxLength: 12
      },
      {
        id: 'airtel',
        name: 'Airtel Money',
        icon: '🔵',
        pattern: '+24399XXXXXXX ou 099XXXXXXX',
        maxLength: 12
      },
      {
        id: 'mpesa',
        name: 'M-Pesa',
        icon: '🟢',
        pattern: '+24397XXXXXXX ou 097XXXXXXX',
        maxLength: 12
      }
    ];
  }

  // Vérifier si on est en mode développement
  isDevelopment() {
    return import.meta.env.DEV || !this.serviceKey || this.serviceKey === 'YOUR_SERVICE_KEY';
  }

  // Formater le numéro de téléphone
  formatPhoneNumber(phone, method) {
    // Nettoyer le numéro
    let cleaned = phone.replace(/\s/g, '').replace(/[^\d+]/g, '');
    
    // Ajouter l'indicatif du Congo si absent
    if (!cleaned.startsWith('+243')) {
      if (cleaned.startsWith('0')) {
        cleaned = '+243' + cleaned.substring(1);
      } else {
        cleaned = '+243' + cleaned;
      }
    }
    
    return cleaned;
  }
}

export default new MonetbilService();
