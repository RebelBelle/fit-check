/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import { execFile } from 'node:child_process';
import { defineConfig, type Plugin } from 'vite';

// Rebuilds tokens/build/*.css whenever a token JSON file changes during `npm run dev`.
function rebuildTokensOnChange(): Plugin {
  return {
    name: 'fit-check-rebuild-tokens',
    apply: (_config, { command, mode }) =>
      command === 'serve' && mode !== 'test',
    configureServer(server) {
      const { logger } = server.config;
      const rebuild = () =>
        execFile(
          'node',
          ['scripts/build-tokens.mjs'],
          (error, _out, stderr) => {
            if (error)
              logger.error(`Token build failed:\n${stderr || error.message}`);
            else logger.info('Tokens rebuilt', { timestamp: true });
          },
        );
      const isTokenSource = (file: string) =>
        /[\\/]tokens[\\/](?!build[\\/]).+\.json$/.test(file);

      rebuild();
      server.watcher.add('tokens/**/*.json');
      for (const event of ['add', 'change', 'unlink'] as const) {
        server.watcher.on(event, (file) => {
          if (isTokenSource(file)) rebuild();
        });
      }
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), rebuildTokensOnChange()],
  server: { port: 5177, strictPort: true },
  // A cached transform of a test file can miss newly added components
  test: { fsModuleCache: false },
  build: {
    // Component and docs SCSS imports are combined into this stable app stylesheet.
    rollupOptions: {
      output: {
        assetFileNames: (assetInfo) => {
          if (assetInfo.name?.endsWith('.css')) {
            const themeFile = assetInfo.originalFileNames?.find((fileName) =>
              fileName.includes('tokens/build/'),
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
