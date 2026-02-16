import React from 'react';
import { Link } from 'react-router-dom';

const Navbar = () => {
  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/10 bg-slate-950/60 backdrop-blur-md">
      <div className="container mx-auto flex h-20 items-center justify-between px-4">
        
        {/* Logo - On garde l'identité forte de Flexi Trading */}
        <Link to="/" className="flex items-center gap-2 group">
          <img 
            src="/src/assets/logo.png" 
            alt="Flexi Trading Logo" 
            className="h-10 w-10 rounded-lg object-cover group-hover:scale-105 transition-transform"
          />
          <span className="text-xl font-bold tracking-tight text-white">
            Flexi<span className="text-green-500">Trading</span>
          </span>
        </Link>

        {/* Liens de Navigation */}
        <div className="hidden md:flex items-center gap-8">
          <Link to="/" className="text-sm font-medium text-green-400 hover:text-green-300 transition-colors">Accueil</Link>
          <Link to="/depot" className="text-sm font-medium text-green-400 hover:text-green-300 transition-colors">Dépôt</Link>
          <Link to="/retrait" className="text-sm font-medium text-green-400 hover:text-green-300 transition-colors">Retrait</Link>
        </div>

        {/* Boutons d'Action */}
        <div className="flex items-center gap-4">
          <a 
            href="https://wa.me/ton_numero" 
            target="_blank" 
            rel="noopener noreferrer"
            className="hidden sm:block text-sm font-medium text-yellow-400 hover:text-yellow-300 transition-colors"
          >
            Aide WhatsApp
          </a>
          <Link 
            to="/depot" 
            className="rounded-full bg-gradient-to-r from-red-600 to-red-500 px-6 py-2.5 text-sm font-semibold text-white hover:from-red-500 hover:to-red-400 transition-all hover:scale-105 active:scale-95 shadow-lg shadow-red-500/20"
          >
            Démarrer
          </Link>
        </div>
        
      </div>
    </nav>
  );
};

export default Navbar;