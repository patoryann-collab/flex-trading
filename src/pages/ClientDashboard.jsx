import React, { useState, useEffect } from 'react';
import { Search, Filter, ArrowDownCircle, ArrowUpCircle, Clock, CheckCircle, XCircle, AlertCircle, Calendar, DollarSign, Smartphone, Copy, ExternalLink, LogOut, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import transactionService from '../services/transactionService';
import authService from '../services/authService';

const ClientDashboard = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [stats, setStats] = useState({});
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    // Vérifier si l'utilisateur est authentifié
    if (!authService.isAuthenticated()) {
      navigate('/login');
      return;
    }

    // Récupérer l'utilisateur actuel
    const user = authService.getCurrentUser();
    setCurrentUser(user);
    
    loadTransactions(user);
  }, [navigate]);

  useEffect(() => {
    filterTransactions();
  }, [transactions, searchTerm, statusFilter, typeFilter]);

  const loadTransactions = (user) => {
    if (!user) return;
    
    // Récupérer uniquement les transactions de cet utilisateur
    const userTransactions = transactionService.getTransactionsByDerivId(user.derivId);
    
    // Calculer les statistiques pour cet utilisateur
    const userStats = {
      totalDepot: userTransactions
        .filter(tx => tx.type === 'depot' && tx.status === 'completed')
        .reduce((sum, tx) => sum + parseFloat(tx.amount), 0),
      totalRetrait: userTransactions
        .filter(tx => tx.type === 'retrait' && tx.status === 'completed')
        .reduce((sum, tx) => sum + parseFloat(tx.amount), 0),
      enAttente: userTransactions.filter(tx => tx.status === 'pending').length,
      totalTransactions: userTransactions.length,
      completedToday: userTransactions.filter(tx => {
        const today = new Date().toDateString();
        return tx.status === 'completed' && new Date(tx.createdAt).toDateString() === today;
      }).length
    };
    
    setTransactions(userTransactions);
    setStats(userStats);
  };

  const filterTransactions = () => {
    let filtered = transactions;

    // Filtrer par recherche
    if (searchTerm) {
      filtered = filtered.filter(tx => 
        tx.derivId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.partnerId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.phone.includes(searchTerm)
      );
    }

    // Filtrer par statut
    if (statusFilter !== 'all') {
      filtered = filtered.filter(tx => tx.status === statusFilter);
    }

    // Filtrer par type
    if (typeFilter !== 'all') {
      filtered = filtered.filter(tx => tx.type === typeFilter);
    }

    setFilteredTransactions(filtered);
  };

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="text-green-500" size={16} />;
      case 'pending':
        return <Clock className="text-yellow-500" size={16} />;
      case 'failed':
        return <XCircle className="text-red-500" size={16} />;
      case 'cancelled':
        return <AlertCircle className="text-gray-500" size={16} />;
      default:
        return <Clock className="text-gray-500" size={16} />;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'completed':
        return 'Terminé';
      case 'pending':
        return 'En attente';
      case 'failed':
        return 'Échoué';
      case 'cancelled':
        return 'Annulé';
      default:
        return status;
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const openPaymentPage = (monetbilUrl) => {
    if (monetbilUrl) {
      window.open(monetbilUrl, '_blank');
    }
  };

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  return (
    <div className="max-w-7xl mx-auto pt-10 space-y-8">
      {/* Header avec informations utilisateur */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Tableau de Bord Client</h1>
          <p className="text-slate-400">Historique complet de vos transactions FlexiTrading</p>
        </div>
        
        {currentUser && (
          <div className="flex items-center gap-4 bg-slate-900/50 border border-white/10 rounded-2xl p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-green-600/20 text-green-500 rounded-full flex items-center justify-center">
                <User size={20} />
              </div>
              <div>
                <p className="text-white font-medium">
                  {currentUser.firstName} {currentUser.lastName}
                </p>
                <p className="text-slate-400 text-sm">
                  ID: {currentUser.derivId}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 bg-red-600/20 text-red-500 rounded-lg hover:bg-red-600/30 transition-colors"
              title="Se déconnecter"
            >
              <LogOut size={18} />
            </button>
          </div>
        )}
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-400 text-sm">Total Dépôts</span>
            <ArrowDownCircle className="text-blue-500" size={20} />
          </div>
          <p className="text-2xl font-bold text-white">{stats.totalDepot || 0}$</p>
          <p className="text-xs text-slate-500 mt-1">Aujourd'hui</p>
        </div>

        <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-400 text-sm">Total Retraits</span>
            <ArrowUpCircle className="text-emerald-500" size={20} />
          </div>
          <p className="text-2xl font-bold text-white">{stats.totalRetrait || 0}$</p>
          <p className="text-xs text-slate-500 mt-1">Aujourd'hui</p>
        </div>

        <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-400 text-sm">En Attente</span>
            <Clock className="text-yellow-500" size={20} />
          </div>
          <p className="text-2xl font-bold text-white">{stats.enAttente || 0}</p>
          <p className="text-xs text-slate-500 mt-1">Transactions</p>
        </div>

        <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-400 text-sm">Total Transactions</span>
            <DollarSign className="text-purple-500" size={20} />
          </div>
          <p className="text-2xl font-bold text-white">{stats.totalTransactions || 0}</p>
          <p className="text-xs text-slate-500 mt-1">Historique</p>
        </div>
      </div>

      {/* Filtres */}
      <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Recherche */}
          <div className="relative">
            <Search className="absolute left-3 top-3 text-slate-500" size={18} />
            <input
              type="text"
              placeholder="Rechercher (ID Deriv, transaction...)"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-10 pr-4 focus:border-green-500 outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Filtre statut */}
          <select
            className="bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 focus:border-green-500 outline-none transition-all"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">Tous les statuts</option>
            <option value="pending">En attente</option>
            <option value="completed">Terminé</option>
            <option value="failed">Échoué</option>
            <option value="cancelled">Annulé</option>
          </select>

          {/* Filtre type */}
          <select
            className="bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 focus:border-green-500 outline-none transition-all"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="all">Tous les types</option>
            <option value="depot">Dépôts</option>
            <option value="retrait">Retraits</option>
          </select>

          {/* Bouton rafraîchir */}
          <button
            onClick={loadTransactions}
            className="bg-green-600 hover:bg-green-500 text-white rounded-xl py-3 px-4 font-medium transition-colors"
          >
            Rafraîchir
          </button>
        </div>
      </div>

      {/* Tableau des transactions */}
      <div className="bg-slate-900/50 border border-white/10 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-white/10">
          <h2 className="text-xl font-semibold text-white flex items-center gap-2">
            <Calendar className="text-blue-500" />
            Historique des Transactions ({filteredTransactions.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-slate-400 border-b border-white/10 text-sm">
                <th className="p-4 text-left">Date</th>
                <th className="p-4 text-left">Type</th>
                <th className="p-4 text-left">ID Transaction</th>
                <th className="p-4 text-left">ID Deriv</th>
                <th className="p-4 text-left">Montant</th>
                <th className="p-4 text-left">Méthode</th>
                <th className="p-4 text-left">Statut</th>
                <th className="p-4 text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan="8" className="p-8 text-center text-slate-500">
                    Aucune transaction trouvée
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="p-4">
                      <div className="text-white text-sm">{formatDate(tx.createdAt)}</div>
                    </td>
                    <td className="p-4">
                      <span className={`flex items-center gap-2 font-bold ${
                        tx.type === 'depot' ? 'text-blue-500' : 'text-emerald-500'
                      }`}>
                        {tx.type === 'depot' ? <ArrowDownCircle size={16}/> : <ArrowUpCircle size={16}/>}
                        {tx.type === 'depot' ? 'Dépôt' : 'Retrait'}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="space-y-1">
                        <div className="text-white font-mono text-sm">{tx.id}</div>
                        <div className="text-xs text-slate-500">Partenaire: {tx.partnerId}</div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="text-white font-mono">{tx.derivId}</span>
                    </td>
                    <td className="p-4">
                      <div className="space-y-1">
                        <div className="text-white font-bold">{tx.amount}$</div>
                        <div className="text-xs text-slate-500">{tx.amountFCFA} FCFA</div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Smartphone size={14} className="text-slate-500" />
                        <span className="text-white capitalize">{tx.method}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(tx.status)}
                        <span className="text-white">{getStatusText(tx.status)}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => copyToClipboard(tx.id, tx.id)}
                          className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
                          title="Copier l'ID"
                        >
                          {copiedId === tx.id ? <CheckCircle size={14} className="text-green-500" /> : <Copy size={14} />}
                        </button>
                        {tx.monetbilUrl && tx.status === 'pending' && (
                          <button
                            onClick={() => openPaymentPage(tx.monetbilUrl)}
                            className="p-2 bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors"
                            title="Ouvrir la page de paiement"
                          >
                            <ExternalLink size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ClientDashboard;
