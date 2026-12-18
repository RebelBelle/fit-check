import react from '@vitejs/plugin-react';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { defineConfig, type Plugin } from 'vite';
import { createComponent } from './scripts/create-component.mjs';

// Rebuilds tokens/build/*.css whenever a token JSON file changes during `npm run dev`.
function rebuildTokensOnChange(): Plugin {
  return {
    name: 'fit-check-rebuild-tokens',
    apply: 'serve',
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

// The New Component page's Create Component button: POST a contract to save
// it and run the scaffold. Dev server only.
function createComponentEndpoint(): Plugin {
  return {
    name: 'fit-check-create-component',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__fit-check/components', (request, response) => {
        if (request.method !== 'POST') {
          response.statusCode = 405;
          response.end();
          return;
        }
        let body = '';
        request.on('data', (chunk) => (body += chunk));
        request.on('end', async () => {
          let result;
          try {
            const { validateComponentContract } = await server.ssrLoadModule(
              '/src/components/contracts.types.ts',
            );
            result = await createComponent({
              contract: JSON.parse(body),
              root: server.config.root,
              validate: validateComponentContract,
              scaffold: (path: string) =>
                promisify(execFile)('node', [
                  'scripts/scaffold-component.mjs',
                  path,
                ]),
            });
          } catch (error) {
            result = { status: 500, body: { error: String(error) } };
          }
          response.statusCode = result.status;
          response.setHeader('Content-Type', 'application/json');
          response.end(JSON.stringify(result.body));
        });
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), rebuildTokensOnChange(), createComponentEndpoint()],
  server: { port: 5177, strictPort: true },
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
