import React, { useState, useEffect } from 'react';
import { Smartphone, DollarSign, ArrowRight, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import transactionService from '../services/transactionService';
import monetbilService from '../services/monetbilService';

const Depot = () => {
  const [amount, setAmount] = useState('');
  const [derivId, setDerivId] = useState('');
  const [method, setMethod] = useState('orange');
  const [totalToPay, setTotalToPay] = useState(0);
  const [phone, setPhone] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [currentTransaction, setCurrentTransaction] = useState(null);

  const RATE = 750; // Exemple: 1$ = 750 FCFA (à synchroniser avec ton backend plus tard)

  useEffect(() => {
    if (amount) {
      setTotalToPay(amount * RATE);
    } else {
      setTotalToPay(0);
    }
  }, [amount]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    try {
      // Validation du numéro de téléphone
      const phoneValidation = monetbilService.validatePhoneNumber(phone, method);
      if (!phoneValidation.valid) {
        setError(phoneValidation.message);
        return;
      }

      // Préparer les données de paiement
      const paymentData = {
        amount: parseFloat(amount),
        phone: monetbilService.formatPhoneNumber(phone, method),
        derivId: derivId,
        type: 'depot',
        method: method,
        firstName: firstName,
        lastName: lastName,
        email: email
      };

      // Démarrer le paiement Monetbil
      const paymentResult = await monetbilService.startPayment(paymentData);

      if (paymentResult.success) {
        // Créer la transaction locale
        const transaction = transactionService.addTransaction({
          ...paymentData,
          amountFCFA: totalToPay,
          monetbilPaymentRef: paymentResult.paymentRef,
          monetbilUrl: paymentResult.paymentUrl
        });

        setCurrentTransaction(transaction);
        setSuccess(`Transaction initiée avec succès! ID: ${transaction.id}`);

        // Rediriger vers la page de paiement Monetbil
        if (!paymentResult.simulated) {
          window.open(paymentResult.paymentUrl, '_blank');
        } else {
          // En développement, laisser la transaction en attente de validation admin
          setSuccess('Transaction créée avec succès! En attente de validation par l\'administrateur.');
        }
      } else {
        setError(paymentResult.error || 'Erreur lors de l\'initialisation du paiement');
      }
    } catch (error) {
      console.error('Erreur:', error);
      setError('Une erreur est survenue. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  };

  // Réinitialiser le formulaire
  const resetForm = () => {
    setAmount('');
    setDerivId('');
    setPhone('');
    setFirstName('');
    setLastName('');
    setEmail('');
    setError('');
    setSuccess('');
    setCurrentTransaction(null);
  };

  // Obtenir les méthodes de paiement disponibles
  const paymentMethods = monetbilService.getPaymentMethods();

  return (
    <div className="max-w-2xl mx-auto pt-10">
      <div className="bg-slate-900/50 border border-white/10 rounded-3xl p-8 backdrop-blur-xl">
        <h2 className="text-3xl font-bold mb-2">Effectuer un dépôt</h2>
        <p className="text-slate-400 mb-8">Rechargez votre compte Deriv instantanément.</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* ID Deriv */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">ID de compte Deriv (CRxxxxxx)</label>
            <div className="relative">
              <input 
                type="text" 
                required
                placeholder="Ex: CR1234567"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-4 px-12 focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none transition-all"
                value={derivId}
                onChange={(e) => setDerivId(e.target.value.toUpperCase())}
              />
              <DollarSign className="absolute left-4 top-4 text-slate-500" size={20} />
            </div>
          </div>

          {/* Montant en Dollars */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Montant à recevoir ($)</label>
            <div className="relative">
              <input 
                type="number" 
                required
                placeholder="Min 5$"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-4 px-12 focus:border-blue-500 outline-none"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
              <span className="absolute left-4 top-4 text-green-500 font-bold">$</span>
            </div>
          </div>

          {/* Numéro de téléphone */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Numéro {paymentMethods.find(m => m.id === method)?.name}
            </label>
            <div className="relative">
              <input 
                type="tel" 
                required
                placeholder={paymentMethods.find(m => m.id === method)?.pattern}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-4 px-12 focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none transition-all"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <Smartphone className="absolute left-4 top-4 text-slate-500" size={20} />
            </div>
          </div>

          {/* Méthode de Paiement */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-4">Méthode de paiement</label>
            <div className="grid grid-cols-3 gap-3">
              {paymentMethods.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMethod(m.id)}
                  className={`py-3 rounded-xl border font-bold capitalize transition-all flex items-center justify-center gap-2 ${
                    method === m.id 
                    ? 'border-green-500 bg-green-500/10 text-green-500' 
                    : 'border-slate-800 bg-slate-950 text-slate-500 hover:border-slate-700'
                  }`}
                >
                  <span>{m.icon}</span> {m.name}
                </button>
              ))}
            </div>
          </div>

          {/* Informations personnelles */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Prénom</label>
              <input 
                type="text" 
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-4 px-4 focus:border-green-500 outline-none transition-all"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Nom</label>
              <input 
                type="text" 
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-4 px-4 focus:border-green-500 outline-none transition-all"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Email (optionnel)</label>
            <input 
              type="email" 
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-4 px-4 focus:border-green-500 outline-none transition-all"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* Résumé du calcul */}
          <div className="bg-green-600/5 border border-green-500/20 rounded-2xl p-6 my-8">
            <div className="flex justify-between items-center mb-2">
              <span className="text-slate-400">Taux appliqué</span>
              <span className="font-medium">1$ = {RATE} FCFA</span>
            </div>
            <div className="flex justify-between items-center text-xl font-bold">
              <span>Total à payer</span>
              <span className="text-green-500">{totalToPay.toLocaleString()} FCFA</span>
            </div>
          </div>

          {/* Messages d'erreur et de succès */}
          {error && (
            <div className="bg-red-600/10 border border-red-500/30 rounded-xl p-4 flex items-center gap-3">
              <AlertCircle className="text-red-500" size={20} />
              <span className="text-red-400">{error}</span>
            </div>
          )}

          {success && (
            <div className="bg-green-600/10 border border-green-500/30 rounded-xl p-4 flex items-center gap-3">
              <CheckCircle2 className="text-green-500" size={20} />
              <span className="text-green-400">{success}</span>
            </div>
          )}

          {currentTransaction && (
            <div className="bg-blue-600/10 border border-blue-500/30 rounded-xl p-4">
              <p className="text-blue-400 text-sm mb-2">Référence transaction:</p>
              <p className="text-white font-mono font-bold">{currentTransaction.id}</p>
              <p className="text-blue-400 text-sm mt-2">ID Partenaire: {currentTransaction.partnerId}</p>
            </div>
          )}

          <button 
            type="submit"
            disabled={isLoading || !amount || !derivId || !phone}
            className="w-full bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-xl shadow-green-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                Traitement en cours...
              </>
            ) : (
              <>
                Confirmer le dépôt <ArrowRight size={20} />
              </>
            )}
          </button>

          {currentTransaction && (
            <button 
              type="button"
              onClick={resetForm}
              className="w-full bg-slate-800 hover:bg-slate-700 py-3 rounded-xl font-medium transition-colors"
            >
              Nouveau dépôt
            </button>
          )}

        </form>
      </div>
    </div>
  );
};

export default Depot;
