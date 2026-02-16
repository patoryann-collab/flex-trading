import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Zap, ShieldCheck, Smartphone, User, LogIn, UserPlus, TrendingUp } from 'lucide-react';
import authService from '../services/authService';

const Home = () => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const checkAuth = () => {
      const authenticated = authService.isAuthenticated();
      const user = authService.getCurrentUser();
      setIsAuthenticated(authenticated);
      setCurrentUser(user);
    };

    checkAuth();
    
    // Écouter les changements de stockage (pour la déconnexion dans d'autres onglets)
    const handleStorageChange = () => {
      checkAuth();
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleDepositClick = () => {
    if (!isAuthenticated) {
      navigate('/login');
    } else {
      navigate('/depot');
    }
  };

  const handleWithdrawClick = () => {
    if (!isAuthenticated) {
      navigate('/login');
    } else {
      navigate('/retrait');
    }
  };
  return (
    <div className="space-y-24 pb-20">
      
      {/* --- SECTION HERO --- */}
      <section className="relative pt-12 text-center">
        {/* Décoration lumineuse en arrière-plan */}
        <div className="absolute top-0 left-1/2 -z-10 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-gradient-to-r from-green-600/20 to-red-600/20 blur-[120px]"></div>
        
        <h1 className="mx-auto max-w-4xl text-5xl font-extrabold tracking-tight sm:text-7xl">
          Rechargez votre compte <span className="text-green-500">Deriv</span> en un clin d'œil.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-yellow-400">
          La plateforme la plus rapide pour vos dépôts et retraits via Mobile Money. 
          Sécurisé, instantané et disponible 24h/7.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          {isAuthenticated ? (
            <>
              <button 
                onClick={handleDepositClick}
                className="flex items-center gap-2 rounded-full bg-gradient-to-r from-red-600 to-red-500 px-8 py-4 text-lg font-bold text-white transition-all hover:from-red-500 hover:to-red-400 hover:scale-105"
              >
                Faire un dépôt <ArrowRight size={20} />
              </button>
              <button 
                onClick={handleWithdrawClick}
                className="rounded-full border border-green-600/50 bg-green-900/30 px-8 py-4 text-lg font-bold text-green-400 transition-all hover:bg-green-800/50 hover:text-green-300"
              >
                Retirer mes gains
              </button>
              <Link 
                to="/dashboard"
                className="rounded-full border border-blue-600/50 bg-blue-900/30 px-8 py-4 text-lg font-bold text-blue-400 transition-all hover:bg-blue-800/50 hover:text-blue-300 flex items-center gap-2"
              >
                <TrendingUp size={20} />
                Mon tableau de bord
              </Link>
            </>
          ) : (
            <>
              <Link 
                to="/register" 
                className="flex items-center gap-2 rounded-full bg-gradient-to-r from-green-600 to-green-500 px-8 py-4 text-lg font-bold text-white transition-all hover:from-green-500 hover:to-green-400 hover:scale-105"
              >
                <UserPlus size={20} />
                Créer mon compte
              </Link>
              <Link 
                to="/login" 
                className="rounded-full border border-blue-600/50 bg-blue-900/30 px-8 py-4 text-lg font-bold text-blue-400 transition-all hover:bg-blue-800/50 hover:text-blue-300 flex items-center gap-2"
              >
                <LogIn size={20} />
                Se connecter
              </Link>
            </>
          )}
        </div>

        {/* Message de bienvenue pour utilisateur connecté */}
        {isAuthenticated && currentUser && (
          <div className="mt-8 bg-green-600/10 border border-green-500/30 rounded-2xl p-6 max-w-md mx-auto">
            <div className="flex items-center gap-3 justify-center">
              <div className="h-12 w-12 bg-green-600/20 text-green-500 rounded-full flex items-center justify-center">
                <User size={24} />
              </div>
              <div className="text-left">
                <p className="text-green-400 font-medium">
                  Bienvenue, {currentUser.firstName}! 👋
                </p>
                <p className="text-green-300 text-sm">
                  ID Deriv: {currentUser.derivId}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* --- SECTION AVANTAGES (CARDS) --- */}
      <section className="grid gap-8 md:grid-cols-3">
        {/* Avantage 1 */}
        <div className="rounded-3xl border border-white/5 bg-slate-900/50 p-8 backdrop-blur-sm">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-green-600/20 text-green-500">
            <Zap size={24} />
          </div>
          <h3 className="text-xl font-bold">Instantané</h3>
          <p className="mt-2 text-yellow-400">Vos fonds sont crédités sur votre compte Deriv en moins de 5 minutes.</p>
        </div>

        {/* Avantage 2 */}
        <div className="rounded-3xl border border-white/5 bg-slate-900/50 p-8 backdrop-blur-sm">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-yellow-600/20 text-yellow-500">
            <ShieldCheck size={24} />
          </div>
          <h3 className="text-xl font-bold">100% Sécurisé</h3>
          <p className="mt-2 text-yellow-400">Une vérification manuelle et automatique pour garantir la sécurité de vos fonds.</p>
        </div>

        {/* Avantage 3 */}
        <div className="rounded-3xl border border-white/5 bg-slate-900/50 p-8 backdrop-blur-sm">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-600/20 text-red-500">
            <Smartphone size={24} />
          </div>
          <h3 className="text-xl font-bold">Multi-Paiement</h3>
          <p className="mt-2 text-yellow-400">Orange Money, Airtel Money, M-Pesa. Gérez tout depuis votre mobile.</p>
        </div>
      </section>

      {/* --- SECTION CTA FINAL --- */}
      <section className="rounded-[2rem] bg-gradient-to-r from-green-700 to-red-900 p-12 text-center">
        <h2 className="text-3xl font-bold text-white">
          {isAuthenticated ? 'Continuer votre trading' : 'Prêt à booster votre trading ?'}
        </h2>
        <p className="mt-4 text-green-100">
          {isAuthenticated 
            ? `Accédez à votre tableau de bord pour suivre vos transactions, ${currentUser?.firstName}.`
            : 'Rejoignez les centaines de traders qui font confiance à Flexi Trading.'
          }
        </p>
        {isAuthenticated ? (
          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              to="/dashboard"
              className="inline-block rounded-full bg-blue-500 px-8 py-3 font-bold text-white transition-transform hover:scale-105 hover:bg-blue-400 flex items-center justify-center gap-2"
            >
              <TrendingUp size={20} />
              Mon tableau de bord
            </Link>
            <button 
              onClick={handleDepositClick}
              className="inline-block rounded-full bg-yellow-400 px-8 py-3 font-bold text-slate-900 transition-transform hover:scale-105 hover:bg-yellow-300 flex items-center justify-center gap-2"
            >
              <ArrowRight size={20} />
              Nouveau dépôt
            </button>
          </div>
        ) : (
          <Link 
            to="/register" 
            className="mt-8 inline-block rounded-full bg-yellow-400 px-8 py-3 font-bold text-slate-900 transition-transform hover:scale-105 hover:bg-yellow-300 flex items-center justify-center gap-2"
          >
            <UserPlus size={20} />
            Commencer maintenant
          </Link>
        )}
      </section>

    </div>
  );
};

export default Home;