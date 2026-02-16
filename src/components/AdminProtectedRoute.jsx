import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import authService from '../services/authService';

const AdminProtectedRoute = ({ children }) => {
  const location = useLocation();
  const isAdmin = authService.isAdmin();

  if (!isAdmin) {
    // Rediriger vers la page de connexion avec l'URL actuelle comme paramètre
    return <Navigate to="/login" state={{ from: location, adminRequired: true }} replace />;
  }

  return children;
};

export default AdminProtectedRoute;
