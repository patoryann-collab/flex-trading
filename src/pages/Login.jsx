import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import authService from '../services/authService';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';
  const adminRequired = location.state?.adminRequired || false;
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Effacer l'erreur quand l'utilisateur tape
    if (error) {
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    try {
      const result = await authService.login(formData.email, formData.password, formData.rememberMe);

      if (result.success) {
        setSuccess('Connexion réussie! Redirection en cours...');
        
        // Rediriger vers la page appropriée après 1 seconde
        setTimeout(() => {
          // Vérifier si l'utilisateur est admin
          if (authService.isAdmin()) {
            // Admin toujours redirigé vers le dashboard admin
            navigate('/admin-elda-secret', { replace: true });
          } else {
            // Utilisateur normal redirigé vers la page demandée
            navigate(from, { replace: true });
          }
        }, 1000);
      } else {
        setError(result.error);
      }
    } catch (error) {
      console.error('Erreur lors de la connexion:', error);
      setError('Une erreur est survenue. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full">
        <div className="bg-slate-900/50 border border-white/10 rounded-3xl p-8 backdrop-blur-xl">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">
              {adminRequired ? 'Connexion Administrateur' : 'Connexion'}
            </h1>
            <p className="text-slate-400">
              {adminRequired ? 'Accédez au tableau de bord administrateur' : 'Accédez à votre compte FlexiTrading'}
            </p>
          </div>

          {/* Messages d'erreur et de succès */}
          {adminRequired && (
            <div className="bg-red-600/10 border border-red-500/30 rounded-xl p-4 mb-6 flex items-center gap-3">
              <AlertCircle className="text-red-500" size={20} />
              <span className="text-red-400">
                Accès administrateur requis. Veuillez vous connecter avec un compte admin.
              </span>
            </div>
          )}

          {error && (
            <div className="bg-red-600/10 border border-red-500/30 rounded-xl p-4 mb-6 flex items-center gap-3">
              <AlertCircle className="text-red-500" size={20} />
              <span className="text-red-400">{error}</span>
            </div>
          )}

          {success && (
            <div className="bg-green-600/10 border border-green-500/30 rounded-xl p-4 mb-6 flex items-center gap-3">
              <CheckCircle className="text-green-500" size={20} />
              <span className="text-green-400">{success}</span>
            </div>
          )}

          {/* Formulaire */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 text-slate-500" size={18} />
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="votre@email.com"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-10 pr-4 focus:border-green-500 outline-none transition-all text-white"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* Mot de passe */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Mot de passe</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 text-slate-500" size={18} />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  required
                  placeholder="Votre mot de passe"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-10 pr-12 focus:border-green-500 outline-none transition-all text-white"
                  value={formData.password}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-slate-500 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Se souvenir de moi */}
            <div className="flex items-center">
              <input
                type="checkbox"
                id="rememberMe"
                name="rememberMe"
                className="w-4 h-4 bg-slate-950 border border-slate-800 rounded focus:border-green-500 focus:ring-1 focus:ring-green-500 text-green-500"
                checked={formData.rememberMe}
                onChange={handleChange}
              />
              <label htmlFor="rememberMe" className="ml-2 text-sm text-slate-300">
                Se souvenir de moi (30 jours)
              </label>
            </div>

            {/* Bouton de connexion */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 py-3 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-xl shadow-green-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Connexion en cours...
                </>
              ) : (
                'Se connecter'
              )}
            </button>
          </form>

          {/* Liens supplémentaires */}
          <div className="mt-6 space-y-4">
            <div className="text-center">
              <p className="text-slate-400">
                Pas encore de compte ?{' '}
                <Link to="/register" className="text-green-500 hover:text-green-400 font-medium transition-colors">
                  Créer un compte
                </Link>
              </p>
            </div>
            
            <div className="text-center">
              <Link 
                to="/forgot-password" 
                className="text-slate-500 hover:text-slate-400 text-sm transition-colors"
              >
                Mot de passe oublié ?
              </Link>
            </div>
          </div>

          {/* Informations de sécurité */}
          <div className="mt-8 p-4 bg-slate-800/30 rounded-xl border border-slate-700/30">
            <p className="text-xs text-slate-500 text-center">
              <span className="font-medium">🔒 Sécurité:</span> Vos données sont cryptées et stockées localement. 
              FlexiTrading ne partage jamais vos informations.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
