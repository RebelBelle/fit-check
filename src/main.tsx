import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';

async function startApp() {
  await Promise.all([
    import('../tokens/build/theme-1.css'),
    import('../tokens/build/theme-2.css'),
  ]);

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void startApp();
