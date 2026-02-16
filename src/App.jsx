import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import AdminProtectedRoute from './components/AdminProtectedRoute';
import Home from './pages/Home';
import Depot from './pages/Depot';
import Retrait from './pages/Retrait';
import AdminDashboard from './pages/AdminDashboard';
import ClientDashboard from './pages/ClientDashboard';
import Login from './pages/Login';
import Register from './pages/Register';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-950 text-white selection:bg-blue-500/30">
        {/* La Navbar sera visible sur toutes les pages */}
        <Navbar />
        
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route 
              path="/depot" 
              element={
                <ProtectedRoute>
                  <Depot />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/retrait" 
              element={
                <ProtectedRoute>
                  <Retrait />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <ClientDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin-elda-secret" 
              element={
                <AdminProtectedRoute>
                  <AdminDashboard />
                </AdminProtectedRoute>
              } 
            />
            {/* Redirection si la page n'existe pas */}
            <Route path="*" element={<Home />} />
          </Routes>
        </main>

        <footer className="py-10 text-center text-slate-500 text-sm border-t border-slate-900">
          © 2026 Flexi<span className="text-green-500">Trading</span> - Service Indépendant
        </footer>
      </div>
    </Router>
  );
}

export default App;