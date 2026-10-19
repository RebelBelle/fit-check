import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Component and docs SCSS imports are combined into this stable app stylesheet.
    rollupOptions: {
      output: {
        assetFileNames: (assetInfo) => {
          if (assetInfo.name?.endsWith('.css')) {
            const themeFile = assetInfo.originalFileNames?.find((fileName) =>
              fileName.includes('tokens/build/theme-'),
            );

            if (themeFile) {
              return `assets/${themeFile.split('/').pop()}`;
            }

            return 'assets/styles.css';
          }

          return 'assets/[name]-[hash][extname]';
        },
      },
    },
  },
});
