import React, { useState, useEffect } from 'react';
import { Landmark, ArrowUpRight, ShieldAlert, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import transactionService from '../services/transactionService';
import authService from '../services/authService';

const Retrait = () => {
  const [amount, setAmount] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [method, setMethod] = useState('orange');
  const [receiveAmount, setReceiveAmount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [currentTransaction, setCurrentTransaction] = useState(null);

  const RATE_RETRAIT = 700; // Taux souvent plus bas pour les retraits

  useEffect(() => {
    setReceiveAmount(amount ? amount * RATE_RETRAIT : 0);
  }, [amount]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    try {
      // Récupérer l'utilisateur connecté
      const currentUser = authService.getCurrentUser();
      if (!currentUser) {
        setError('Vous devez être connecté pour effectuer un retrait');
        return;
      }

      // Validation de base
      if (!amount || parseFloat(amount) < 5) {
        setError('Le montant minimum est de 5$');
        return;
      }

      if (!phoneNumber) {
        setError('Veuillez entrer un numéro de téléphone');
        return;
      }

      // Créer la transaction de retrait
      const transaction = transactionService.addTransaction({
        type: 'retrait',
        amount: parseFloat(amount),
        total: receiveAmount,
        derivId: currentUser.derivId,
        method: method + ' Money',
        phone: phoneNumber,
        firstName: currentUser.firstName,
        lastName: currentUser.lastName,
        email: currentUser.email,
        status: 'pending'
      });

      setCurrentTransaction(transaction);
      setSuccess(`Demande de retrait créée! ID: ${transaction.id}`);
      setAmount('');
      setPhoneNumber('');

    } catch (error) {
      console.error('Erreur lors du retrait:', error);
      setError('Une erreur est survenue. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  };

  // Réinitialiser le formulaire
  const resetForm = () => {
    setAmount('');
    setPhoneNumber('');
    setError('');
    setSuccess('');
    setCurrentTransaction(null);
  };

  return (
    <div className="max-w-2xl mx-auto pt-10">
      <div className="bg-slate-900/50 border border-white/10 rounded-3xl p-8 backdrop-blur-xl">
        <h2 className="text-3xl font-bold mb-2 text-green-500">Retirer mes gains</h2>
        <p className="text-slate-400 mb-8">Recevez votre argent directement sur votre mobile.</p>

        {/* Note importante pour rassurer */}
        <div className="mb-8 flex gap-3 p-4 rounded-2xl bg-yellow-500/10 border border-yellow-500/20 text-yellow-200 text-sm">
          <ShieldAlert className="shrink-0" size={20} />
          <p>Assurez-vous que le numéro de téléphone est correct. Les transferts sont définitifs.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Montant $ à retirer */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Montant à retirer ($)</label>
            <input 
              type="number" 
              placeholder="Ex: 50"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-4 px-6 focus:border-emerald-500 outline-none"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>

          {/* Numéro de téléphone */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Numéro de réception Mobile Money</label>
            <input 
              type="tel" 
              placeholder="Ex: 699 00 00 00"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-4 px-6 focus:border-emerald-500 outline-none"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
            />
          </div>

          {/* Méthode */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-4">Recevoir via</label>
            <div className="grid grid-cols-3 gap-3">
              {['orange', 'airtel', 'mpesa'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMethod(m)}
                  className={`py-3 rounded-xl border font-bold capitalize transition-all ${
                    method === m 
                    ? 'border-green-500 bg-green-500/10 text-green-500' 
                    : 'border-slate-800 bg-slate-950 text-slate-500'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* Résumé */}
          <div className="bg-green-600/5 border border-green-500/20 rounded-2xl p-6">
            <div className="flex justify-between items-center text-xl font-bold">
              <span className="text-slate-300">Vous recevrez</span>
              <span className="text-green-500">{receiveAmount.toLocaleString()} FCFA</span>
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
            </div>
          )}

          <button 
            type="submit"
            disabled={isLoading || !amount || !phoneNumber}
            className="w-full bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 shadow-xl shadow-green-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                Traitement en cours...
              </>
            ) : (
              <>
                Confirmer le retrait <Landmark size={20} />
              </>
            )}
          </button>

          {currentTransaction && (
            <button 
              type="button"
              onClick={resetForm}
              className="w-full bg-slate-800 hover:bg-slate-700 py-3 rounded-xl font-medium transition-colors"
            >
              Nouveau retrait
            </button>
          )}
        </form>
      </div>
    </div>
  );
};

export default Retrait;