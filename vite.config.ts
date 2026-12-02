import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { handleCloudApiRequest } from './server/cloudApi';

function cloudGpuApiPlugin(): Plugin {
  return {
    name: 'imageup-cloud-gpu-api',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.startsWith('/api/')) {
          next();
          return;
        }
        handleCloudApiRequest(req, res, import.meta.dirname)
          .then((handled) => {
            if (!handled) next();
          })
          .catch((err) => {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                error: err instanceof Error ? err.message : 'Internal proxy error',
              })
            );
          });
      });
    },
  };
}

export default defineConfig({
  // GitHub Pages serves the site from https://conan0511.github.io/ImageUP/
  base: process.env.GITHUB_PAGES === 'true' ? '/ImageUP/' : '/',
  plugins: [react(), cloudGpuApiPlugin()],
  optimizeDeps: {
    exclude: ['onnxruntime-web'],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'vendor-react';
          }
        },
      },
    },
  },
});
