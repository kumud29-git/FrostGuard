import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AuthProvider } from 'react-oidc-context'

import './index.css'
import App from './App.jsx'

import AuthGate from './auth/AuthGate.jsx'
import ApiAuthBridge from './auth/ApiAuthBridge.jsx'
import { cognitoConfig } from './auth/cognito'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider {...cognitoConfig}>
      <AuthGate>
        <ApiAuthBridge>
          <App />
        </ApiAuthBridge>
      </AuthGate>
    </AuthProvider>
  </StrictMode>,
)