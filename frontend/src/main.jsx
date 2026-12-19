import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { FirebaseUIProvider } from '@firebase-oss/ui-react'
import { ui } from './lib/firebase.js'
import { AuthProvider } from './context/AuthContext.jsx'
import '@firebase-oss/ui-styles/dist.min.css'
import './index.css'
import './styles/App.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <FirebaseUIProvider ui={ui}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </FirebaseUIProvider>
    </BrowserRouter>
  </StrictMode>,
)
