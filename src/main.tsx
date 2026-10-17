import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../tokens/build/theme-1.css';
import '../tokens/build/theme-2.css';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
