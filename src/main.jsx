import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import authService from './services/authService'
import './i18n/config';

// Initialiser le système d'authentification et le compte admin
authService.initializeUsers();
authService.initializeAdmin();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
