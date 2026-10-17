import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './themes/fit-check.css'
import './themes/theme-1.css'
import './themes/theme-2.css'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
