import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App'
import { AuthProvider } from './auth/AuthContext'
import MobileGate from './components/MobileGate'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MobileGate>
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </MobileGate>
  </StrictMode>,
)
