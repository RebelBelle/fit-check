import '@fontsource-variable/albert-sans';
import '@fontsource-variable/archivo';
import '@fontsource-variable/figtree';
import '@fontsource-variable/inter';
import '@fontsource-variable/montserrat';
import '@fontsource-variable/outfit';
import '@fontsource/dm-mono/400.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { loadProductThemes } from './theming/types';

async function startApp() {
  await loadProductThemes();

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void startApp();
