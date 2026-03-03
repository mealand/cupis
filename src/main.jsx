import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AuthProvider } from './context/AuthContext'
import CUPIS from './CUPIS'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <CUPIS />
    </AuthProvider>
  </StrictMode>
)