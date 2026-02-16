import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Check, X, Clock, Wallet, ArrowDownCircle, ArrowUpCircle, Shield, LogOut, 
  Users, UserPlus, UserMinus, Search, Filter, Eye, Edit2, Trash2, 
  TrendingUp, Activity, DollarSign, CreditCard, Smartphone, AlertTriangle
} from 'lucide-react';
import authService from '../services/authService';
import transactionService from '../services/transactionService';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('transactions');
  const [users, setUsers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [stats, setStats] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    // Vérifier si l'utilisateur est admin
    if (!authService.isAdmin()) {
      navigate('/login');
      return;
    }

    // Charger les données
    loadData();
  }, [navigate]);

  const loadData = () => {
    try {
      // Récupérer toutes les données
      const allUsers = authService.getUsers();
      const allTransactions = transactionService.getTransactions();
      
      // Calculer les statistiques
      const transactionStats = transactionService.getStats();
      const userStats = {
        totalUsers: allUsers.length,
        activeUsers: allUsers.filter(u => u.isActive).length,
        newUsersToday: allUsers.filter(u => {
          const today = new Date().toDateString();
          return new Date(u.createdAt).toDateString() === today;
        }).length
      };
      
      setUsers(allUsers);
      setTransactions(allTransactions.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      setStats({ ...transactionStats, ...userStats });
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = (transactionId) => {
    try {
      transactionService.updateTransactionStatus(transactionId, 'completed');
      loadData(); // Recharger les données
    } catch (error) {
      console.error('Erreur lors de l\'approbation:', error);
    }
  };

  const handleReject = (transactionId) => {
    try {
      transactionService.updateTransactionStatus(transactionId, 'rejected');
      loadData(); // Recharger les données
    } catch (error) {
      console.error('Erreur lors du rejet:', error);
    }
  };

  const handleToggleUserStatus = (userId) => {
    try {
      const allUsers = authService.getUsers();
      const userIndex = allUsers.findIndex(u => u.id === userId);
      
      if (userIndex !== -1) {
        allUsers[userIndex].isActive = !allUsers[userIndex].isActive;
        localStorage.setItem('flexitrading_users', JSON.stringify(allUsers));
        loadData();
      }
    } catch (error) {
      console.error('Erreur lors du changement de statut utilisateur:', error);
    }
  };

  const handleDeleteUser = (userId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ? Cette action est irréversible.')) {
      try {
        const allUsers = authService.getUsers();
        const filteredUsers = allUsers.filter(u => u.id !== userId);
        localStorage.setItem('flexitrading_users', JSON.stringify(filteredUsers));
        
        // Supprimer aussi les transactions de cet utilisateur
        const allTransactions = transactionService.getTransactions();
        const filteredTransactions = allTransactions.filter(tx => tx.derivId !== userId);
        localStorage.setItem('flexitrading_transactions', JSON.stringify(filteredTransactions));
        
        loadData();
      } catch (error) {
        console.error('Erreur lors de la suppression utilisateur:', error);
      }
    }
  };

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  // Filtrer les données
  const filteredTransactions = transactions.filter(tx => {
    const matchesSearch = searchTerm === '' || 
      tx.derivId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || tx.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const filteredUsers = users.filter(user => 
    user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.derivId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* HEADER ADMIN */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <Shield className="text-red-500" size={32} />
            Tableau de Bord Elda
          </h1>
          <p className="text-slate-400">Gestion complète de la plateforme FlexiTrading</p>
        </div>
        
        <button
          onClick={handleLogout}
          className="p-3 bg-red-600/20 text-red-500 rounded-xl hover:bg-red-600/30 transition-colors flex items-center gap-2"
          title="Se déconnecter"
        >
          <LogOut size={18} />
          <span className="hidden sm:inline">Déconnexion</span>
        </button>
      </div>

      {/* STATISTIQUES ÉTENDUES */}
      {!isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-slate-400 text-sm">Utilisateurs Total</span>
              <Users className="text-blue-500" size={20} />
            </div>
            <p className="text-2xl font-bold text-white">{stats.totalUsers || 0}</p>
            <p className="text-xs text-slate-500">{stats.activeUsers || 0} actifs</p>
          </div>
          
          <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-slate-400 text-sm">Dépôts du Jour</span>
              <ArrowDownCircle className="text-green-500" size={20} />
            </div>
            <p className="text-2xl font-bold text-white">{stats.totalDepot || 0}$</p>
            <p className="text-xs text-slate-500">{stats.completedToday || 0} validés</p>
          </div>
          
          <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-slate-400 text-sm">Retraits du Jour</span>
              <ArrowUpCircle className="text-emerald-500" size={20} />
            </div>
            <p className="text-2xl font-bold text-white">{stats.totalRetrait || 0}$</p>
            <p className="text-xs text-slate-500">{stats.enAttente || 0} en attente</p>
          </div>
          
          <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-slate-400 text-sm">Nouveaux Utilisateurs</span>
              <UserPlus className="text-purple-500" size={20} />
            </div>
            <p className="text-2xl font-bold text-white">{stats.newUsersToday || 0}</p>
            <p className="text-xs text-slate-500">aujourd'hui</p>
          </div>
        </div>
      )}

      {/* BARRE DE NAVIGATION PAR ONGLETS */}
      <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-2">
        <div className="flex flex-col sm:flex-row gap-2">
          <button
            onClick={() => setActiveTab('transactions')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-colors ${
              activeTab === 'transactions' 
                ? 'bg-blue-600 text-white' 
                : 'text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <Activity size={18} />
            Transactions
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-colors ${
              activeTab === 'users' 
                ? 'bg-blue-600 text-white' 
                : 'text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <Users size={18} />
            Utilisateurs
          </button>
          <button
            onClick={() => setActiveTab('pending')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-colors ${
              activeTab === 'pending' 
                ? 'bg-blue-600 text-white' 
                : 'text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <Clock size={18} />
            En Attente
            {stats.enAttente > 0 && (
              <span className="bg-red-600 text-xs font-bold px-2 py-1 rounded-full">
                {stats.enAttente}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* BARRE DE RECHERCHE ET FILTRES */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 text-slate-500" size={18} />
          <input
            type="text"
            placeholder="Rechercher..."
            className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 focus:border-blue-500 outline-none transition-all text-white"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        {activeTab === 'transactions' && (
          <select
            className="bg-slate-900/50 border border-white/10 rounded-xl py-3 px-4 focus:border-blue-500 outline-none transition-all text-white"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">Tous les statuts</option>
            <option value="pending">En attente</option>
            <option value="completed">Complétés</option>
            <option value="rejected">Rejetés</option>
          </select>
        )}
      </div>

      {/* CONTENU DES ONGLETS */}
      {isLoading ? (
        <div className="text-center py-12">
          <p className="text-slate-400">Chargement des données...</p>
        </div>
      ) : (
        <>
          {/* ONGLET TRANSACTIONS */}
          {activeTab === 'transactions' && (
            <div className="bg-slate-900/50 border border-white/10 rounded-3xl overflow-hidden">
              <div className="p-6 border-b border-white/5">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Activity className="text-blue-500" /> Toutes les Transactions
                </h2>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-slate-500 border-b border-white/5 text-sm">
                      <th className="p-6">Type</th>
                      <th className="p-6">Client</th>
                      <th className="p-6">Montant</th>
                      <th className="p-6">Méthode</th>
                      <th className="p-6">Statut</th>
                      <th className="p-6">Date</th>
                      <th className="p-6">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredTransactions.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="p-12 text-center text-slate-500">
                          Aucune transaction trouvée
                        </td>
                      </tr>
                    ) : (
                      filteredTransactions.map((tx) => (
                        <tr key={tx.id} className="hover:bg-white/[0.02] transition-colors">
                          <td className="p-6">
                            <span className={`flex items-center gap-2 font-bold ${tx.type === 'depot' ? 'text-blue-500' : 'text-emerald-500'}`}>
                              {tx.type === 'depot' ? <ArrowDownCircle size={16}/> : <ArrowUpCircle size={16}/>}
                              {tx.type.toUpperCase()}
                            </span>
                          </td>
                          <td className="p-6">
                            <div>
                              <p className="font-mono text-white text-sm">{tx.derivId}</p>
                              <p className="text-xs text-slate-500">{tx.id}</p>
                              {tx.phone && (
                                <p className="text-xs text-blue-400 mt-1">
                                  📱 {tx.phone}
                                </p>
                              )}
                            </div>
                          </td>
                          <td className="p-6">
                            <p className="font-bold text-white">{tx.amount}$</p>
                            <p className="text-xs text-slate-500">{tx.total} FCFA</p>
                          </td>
                          <td className="p-6">
                            <span className="px-3 py-1 bg-slate-800 rounded-lg text-xs font-medium">{tx.method}</span>
                          </td>
                          <td className="p-6">
                            <span className={`px-3 py-1 rounded-lg text-xs font-medium ${
                              tx.status === 'completed' ? 'bg-emerald-600/20 text-emerald-400' :
                              tx.status === 'rejected' ? 'bg-red-600/20 text-red-400' :
                              'bg-blue-600/20 text-blue-400'
                            }`}>
                              {tx.status === 'completed' ? 'Complété' :
                               tx.status === 'rejected' ? 'Rejeté' : 'En attente'}
                            </span>
                          </td>
                          <td className="p-6">
                            <p className="text-xs text-slate-400">
                              {new Date(tx.createdAt).toLocaleDateString('fr-FR', {
                                day: '2-digit',
                                month: '2-digit',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          </td>
                          <td className="p-6">
                            {tx.status === 'pending' && (
                              <div className="flex gap-2">
                                <button 
                                  onClick={() => handleApprove(tx.id)}
                                  className="h-9 w-9 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg flex items-center justify-center transition-colors"
                                  title="Approuver"
                                >
                                  <Check size={18} />
                                </button>
                                <button 
                                  onClick={() => handleReject(tx.id)}
                                  className="h-9 w-9 bg-red-600 hover:bg-red-500 text-white rounded-lg flex items-center justify-center transition-colors"
                                  title="Rejeter"
                                >
                                  <X size={18} />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ONGLET UTILISATEURS */}
          {activeTab === 'users' && (
            <div className="bg-slate-900/50 border border-white/10 rounded-3xl overflow-hidden">
              <div className="p-6 border-b border-white/5">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Users className="text-purple-500" /> Gestion des Utilisateurs
                </h2>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-slate-500 border-b border-white/5 text-sm">
                      <th className="p-6">Utilisateur</th>
                      <th className="p-6">Contact</th>
                      <th className="p-6">ID Deriv</th>
                      <th className="p-6">Statut</th>
                      <th className="p-6">Inscription</th>
                      <th className="p-6">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="p-12 text-center text-slate-500">
                          Aucun utilisateur trouvé
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((user) => (
                        <tr key={user.id} className="hover:bg-white/[0.02] transition-colors">
                          <td className="p-6">
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 bg-blue-600/20 text-blue-500 rounded-full flex items-center justify-center">
                                <UserPlus size={18} />
                              </div>
                              <div>
                                <p className="font-medium text-white">
                                  {user.firstName} {user.lastName}
                                </p>
                                <p className="text-xs text-slate-500">{user.id}</p>
                              </div>
                            </div>
                          </td>
                          <td className="p-6">
                            <div>
                              <p className="text-white text-sm">{user.email}</p>
                              <p className="text-xs text-slate-500">{user.phone}</p>
                            </div>
                          </td>
                          <td className="p-6">
                            <span className="font-mono text-white text-sm">{user.derivId}</span>
                          </td>
                          <td className="p-6">
                            <span className={`px-3 py-1 rounded-lg text-xs font-medium ${
                              user.isActive ? 'bg-emerald-600/20 text-emerald-400' : 'bg-red-600/20 text-red-400'
                            }`}>
                              {user.isActive ? 'Actif' : 'Inactif'}
                            </span>
                          </td>
                          <td className="p-6">
                            <p className="text-xs text-slate-400">
                              {new Date(user.createdAt).toLocaleDateString('fr-FR', {
                                day: '2-digit',
                                month: '2-digit',
                                year: '2-digit'
                              })}
                            </p>
                          </td>
                          <td className="p-6">
                            <div className="flex gap-2">
                              <button 
                                onClick={() => handleToggleUserStatus(user.id)}
                                className={`h-9 w-9 rounded-lg flex items-center justify-center transition-colors ${
                                  user.isActive 
                                    ? 'bg-orange-600 hover:bg-orange-500 text-white' 
                                    : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                                }`}
                                title={user.isActive ? 'Désactiver' : 'Activer'}
                              >
                                {user.isActive ? <X size={18} /> : <Check size={18} />}
                              </button>
                              <button 
                                onClick={() => handleDeleteUser(user.id)}
                                className="h-9 w-9 bg-red-600 hover:bg-red-500 text-white rounded-lg flex items-center justify-center transition-colors"
                                title="Supprimer"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ONGLET EN ATTENTE */}
          {activeTab === 'pending' && (
            <div className="bg-slate-900/50 border border-white/10 rounded-3xl overflow-hidden">
              <div className="p-6 border-b border-white/5 flex justify-between items-center">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Clock className="text-orange-500" /> Transactions en Attente
                </h2>
                <span className="bg-orange-600 text-xs font-bold px-3 py-1 rounded-full">
                  {transactions.filter(tx => tx.status === 'pending').length} NOUVELLES
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-slate-500 border-b border-white/5 text-sm">
                      <th className="p-6">Type</th>
                      <th className="p-6">Client</th>
                      <th className="p-6">Montant</th>
                      <th className="p-6">Méthode</th>
                      <th className="p-6">Date</th>
                      <th className="p-6">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {transactions.filter(tx => tx.status === 'pending').length === 0 ? (
                      <tr>
                        <td colSpan="6" className="p-12 text-center text-slate-500">
                          Aucune transaction en attente
                        </td>
                      </tr>
                    ) : (
                      transactions
                        .filter(tx => tx.status === 'pending')
                        .map((tx) => (
                          <tr key={tx.id} className="hover:bg-white/[0.02] transition-colors bg-orange-600/5">
                            <td className="p-6">
                              <span className={`flex items-center gap-2 font-bold ${tx.type === 'depot' ? 'text-blue-500' : 'text-emerald-500'}`}>
                                {tx.type === 'depot' ? <ArrowDownCircle size={16}/> : <ArrowUpCircle size={16}/>}
                                {tx.type.toUpperCase()}
                              </span>
                            </td>
                            <td className="p-6">
                              <div>
                                <p className="font-mono text-white text-sm">{tx.derivId}</p>
                                <p className="text-xs text-slate-500">{tx.id}</p>
                                {tx.phone && (
                                  <p className="text-xs text-blue-400 mt-1">
                                    📱 {tx.phone}
                                  </p>
                                )}
                              </div>
                            </td>
                            <td className="p-6">
                              <p className="font-bold text-white">{tx.amount}$</p>
                              <p className="text-xs text-slate-500">{tx.total} FCFA</p>
                            </td>
                            <td className="p-6">
                              <span className="px-3 py-1 bg-slate-800 rounded-lg text-xs font-medium">{tx.method}</span>
                            </td>
                            <td className="p-6">
                              <p className="text-xs text-slate-400">
                                {new Date(tx.createdAt).toLocaleDateString('fr-FR', {
                                  day: '2-digit',
                                  month: '2-digit',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </p>
                            </td>
                            <td className="p-6">
                              <div className="flex gap-2">
                                <button 
                                  onClick={() => handleApprove(tx.id)}
                                  className="h-9 w-9 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg flex items-center justify-center transition-colors shadow-lg shadow-emerald-600/20"
                                  title="Approuver"
                                >
                                  <Check size={18} />
                                </button>
                                <button 
                                  onClick={() => handleReject(tx.id)}
                                  className="h-9 w-9 bg-red-600 hover:bg-red-500 text-white rounded-lg flex items-center justify-center transition-colors"
                                  title="Rejeter"
                                >
                                  <X size={18} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminDashboard;