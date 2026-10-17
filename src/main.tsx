import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../tokens/themes/theme-1.scss'
import '../tokens/themes/theme-2.scss'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
