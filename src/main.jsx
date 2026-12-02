import React from 'react'
import { createRoot } from 'react-dom/client'
import './marca.js' // Tematização RI-1201: grava data-marca no elemento raiz antes do primeiro render
import App from './App.jsx'
import './styles.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
